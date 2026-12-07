import { HubunganKeluarga, StatusWarga } from "@/app/generated/prisma/enums";
import { normalizeDate, normalizeOptionalText } from "../civil-registry/_lib";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { assertKkAktif, assertNoActiveHead, STATUS_AKTIF, STATUS_KELUAR } from "./_lib";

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
        // kepala lama diturunkan agar KK tak punya dua kepala (list KK mengambil 1 kepala)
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

    return updated;
  });
}