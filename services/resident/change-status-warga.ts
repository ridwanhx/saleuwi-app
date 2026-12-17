import { HubunganKeluarga, StatusKk, StatusWarga } from "@/app/generated/prisma/enums";
import { normalizeDate, normalizeOptionalText } from "../civil-registry/_lib";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { recordOutboxEvent } from "@/services/outbox.service";
import { assertKkAktif, assertNoActiveHead, STATUS_AKTIF, STATUS_KELUAR } from "./_lib";
import { deactivateFinanceForKk } from "../finance/outbox-consumer";

export async function changeStatusWarga(
  id: string,
  payload: {
    status: StatusWarga;
    tanggalEfektif: Date;
    dicatatOleh: string;
    keterangan?: string | null;
    alamatTujuan?: string | null; // untuk PINDAH
    berkasId?: string | null; // surat pindah / akta kematian
    kepalaBaruId?: string; // anggota KK yang sama, wajib bila kepala keluarga keluar
  },
  auditContext?: {
    actorRole?: string | null;
    ipAddress?: string | null;
    userAgent?: string | null;
  }
) {
  const wargaId = id.trim();
  if (!wargaId) throw new Error("WARGA_ID_REQUIRED");
  const dicatatOleh = payload.dicatatOleh.trim();
  if (!dicatatOleh) throw new Error("PENCATAT_REQUIRED");

  const tanggalEfektif = normalizeDate(payload.tanggalEfektif, "INVALID_TANGGAL_EFEKTIF");
  const keterangan = normalizeOptionalText(payload.keterangan, 1000, "INVALID_KETERANGAN");
  const alamatTujuan = normalizeOptionalText(payload.alamatTujuan, 500, "INVALID_ALAMAT_TUJUAN");

  const warga = await prisma.warga.findUnique({
    where: { id: wargaId },
    select: {
      kkId: true,
      namaLengkap: true,
      status: true,
      hubunganKeluarga: true,
      kartuKeluarga: {
        select: {
          rtId: true,
          status: true,
          rt: { select: { rwId: true } },
        },
      },
    },
  });
  if (!warga) throw new Error("WARGA_NOT_FOUND");
  if (warga.status === StatusWarga.MENINGGAL) throw new Error("WARGA_DECEASED");
  if (warga.status === payload.status) throw new Error("STATUS_UNCHANGED");

  const isHead = warga.hubunganKeluarga === HubunganKeluarga.KEPALA_KELUARGA;
  const keluar = STATUS_KELUAR.includes(payload.status);

  if (!keluar) {
    // kembali aktif (mis. PINDAH -> TETAP): KK harus aktif dan tidak boleh ada kepala ganda
    await assertKkAktif(warga.kkId);
    if (isHead) await assertNoActiveHead(warga.kkId, wargaId);
  }

  const mustReplaceHead =
    keluar &&
    isHead &&
    STATUS_AKTIF.includes(warga.status) &&
    (await prisma.warga.count({
      where: { kkId: warga.kkId, status: { in: STATUS_AKTIF }, NOT: { id: wargaId } },
    })) > 0;
  if (mustReplaceHead && !payload.kepalaBaruId) throw new Error("KEPALA_BARU_REQUIRED");

  return await prisma.$transaction(async (tx) => {
    if (mustReplaceHead) {
      const promoted = await tx.warga.updateMany({
        where: {
          id: payload.kepalaBaruId,
          kkId: warga.kkId,
          status: { in: STATUS_AKTIF },
          NOT: { id: wargaId },
        },
        data: { hubunganKeluarga: HubunganKeluarga.KEPALA_KELUARGA },
      });
      if (promoted.count !== 1) throw new Error("KEPALA_BARU_INVALID"); // rollback otomatis
    }

    const updated = await tx.warga.update({
      where: { id: wargaId },
      data: {
        status: payload.status,
        statusSejak: tanggalEfektif,
        ...(mustReplaceHead ? { hubunganKeluarga: HubunganKeluarga.LAINNYA } : {}),
        riwayatStatus: {
          create: {
            statusLama: warga.status,
            statusBaru: payload.status,
            tanggalEfektif,
            keterangan,
            alamatTujuan,
            berkasId: payload.berkasId || null,
            dicatatOleh,
          },
        },
      },
      select: { id: true, kkId: true, status: true, statusSejak: true, hubunganKeluarga: true },
    });

    await recordAuditLog(tx, {
      actorId: dicatatOleh,
      actorRole: auditContext?.actorRole ?? null,
      rwId: warga.kartuKeluarga.rt.rwId,
      rtId: warga.kartuKeluarga.rtId,
      aksi: "WARGA_STATUS_CHANGED",
      entitas: "warga",
      entitasId: updated.id,
      ringkasan: `Status ${warga.namaLengkap} diubah dari ${warga.status} menjadi ${updated.status}`,
      dataLama: {
        status: warga.status,
        hubunganKeluarga: warga.hubunganKeluarga,
      },
      dataBaru: {
        status: updated.status,
        hubunganKeluarga: updated.hubunganKeluarga,
        tanggalEfektif: tanggalEfektif.toISOString(),
        ...(mustReplaceHead ? { kepalaBaruId: payload.kepalaBaruId } : {}),
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    await recordOutboxEvent(tx, {
      eventType: "warga.status_changed",
      aggregateId: updated.id,
      rwId: warga.kartuKeluarga.rt.rwId,
      rtId: warga.kartuKeluarga.rtId,
      payload: {
        wargaId: updated.id,
        kkId: updated.kkId,
        previousStatus: warga.status,
        newStatus: updated.status,
        isHead,
        kepalaBaruId: payload.kepalaBaruId ?? null,
        effectiveDate: tanggalEfektif.toISOString(),
      },
    });

    let kkAutoDeactivated = false;
    if (keluar && warga.kartuKeluarga.status === StatusKk.AKTIF) {
      const remainingActive = await tx.warga.count({
        where: { kkId: warga.kkId, status: { in: STATUS_AKTIF } },
      });

      if (remainingActive === 0) {
        const alasanNonaktif = `Otomatis dinonaktifkan: tidak ada anggota aktif tersisa (${warga.namaLengkap} ${payload.status.toLowerCase()})`;

        const deactivatedKk = await tx.kartuKeluarga.update({
          where: { id: warga.kkId },
          data: {
            status: StatusKk.NONAKTIF,
            dinonaktifkanPada: tanggalEfektif,
            alasanNonaktif,
          },
          select: { id: true, status: true, dinonaktifkanPada: true, alasanNonaktif: true },
        });

        await recordAuditLog(tx, {
          actorId: dicatatOleh,
          actorRole: auditContext?.actorRole ?? null,
          rwId: warga.kartuKeluarga.rt.rwId,
          rtId: warga.kartuKeluarga.rtId,
          aksi: "KK_DEACTIVATED",
          entitas: "kartu_keluarga",
          entitasId: deactivatedKk.id,
          ringkasan: "Menonaktifkan Kartu Keluarga secara otomatis (0 anggota aktif)",
          dataLama: { status: warga.kartuKeluarga.status },
          dataBaru: {
            status: deactivatedKk.status,
            alasanNonaktif: deactivatedKk.alasanNonaktif,
            dinonaktifkanPada: deactivatedKk.dinonaktifkanPada?.toISOString() ?? null,
          },
          ipAddress: auditContext?.ipAddress ?? null,
          userAgent: auditContext?.userAgent ?? null,
        });

        await recordOutboxEvent(tx, {
          eventType: "kk.deactivated",
          aggregateId: deactivatedKk.id,
          rwId: warga.kartuKeluarga.rt.rwId,
          rtId: warga.kartuKeluarga.rtId,
          payload: {
            kkId: deactivatedKk.id,
            reason: "NO_ACTIVE_MEMBERS",
            triggeredByWargaId: updated.id,
            effectiveDate: tanggalEfektif.toISOString(),
          },
        });

        const financeResult = await deactivateFinanceForKk(tx, {
          kkId: deactivatedKk.id,
          effectiveDate: tanggalEfektif,
          alasanHenti: "KK dinonaktifkan",
          includeCurrentMonth: false, // ubah ke true bila tagihan bulan berjalan ikut dihentikan
        });

        await recordAuditLog(tx, {
          actorId: dicatatOleh,
          actorRole: auditContext?.actorRole ?? null,
          rwId: warga.kartuKeluarga.rt.rwId,
          rtId: warga.kartuKeluarga.rtId,
          aksi: "KK_DEACTIVATED_FINANCE_SYNC",
          entitas: "kartu_keluarga",
          entitasId: deactivatedKk.id,
          ringkasan: `Menghentikan ${financeResult.stoppedSubscriptions} langganan dan ${financeResult.stoppedBills} tagihan mendatang`,
          dataBaru: financeResult,
          ipAddress: auditContext?.ipAddress ?? null,
          userAgent: auditContext?.userAgent ?? null,
        });

        kkAutoDeactivated = true;
      }
    }

    return { ...updated, kkAutoDeactivated };
  });
}