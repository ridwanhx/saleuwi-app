import {
  ArahTransaksi,
  StatusPembayaran,
  StatusTagihan,
} from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { normalizeRequiredText, normalizeUuid } from "../_lib";
import { ensureDefaultKategoriTransaksi } from "../transaction-category/default-categories";

export async function verifyManualPayment(
  pembayaranId: string,
  payload: {
    keputusan: "APPROVE" | "REJECT";
    diverifikasiOleh: string;
    catatanVerifikasi?: string | null;
  },
  auditContext?: AuditContext
) {
  const id = normalizeUuid(pembayaranId, "PAYMENT_ID_REQUIRED");
  const diverifikasiOleh = normalizeUuid(payload.diverifikasiOleh, "USER_ID_REQUIRED");

  const catatanVerifikasi =
    payload.keputusan === "REJECT"
      ? normalizeRequiredText(
          payload.catatanVerifikasi ?? "",
          500,
          "REJECTION_REASON_REQUIRED"
        )
      : payload.catatanVerifikasi?.trim() || null;

  await ensureDefaultKategoriTransaksi();

  return await prisma.$transaction(async (tx) => {
    const payment = await tx.pembayaran.findUnique({
      where: { id },
      select: {
        id: true,
        kkId: true,
        status: true,
        totalBayar: true,
        kartuKeluarga: {
          select: { rtId: true, rt: { select: { rwId: true } } },
        },
        manual: {
          select: { berkasId: true, tanggalTransfer: true },
        },
        pembayaranTagihan: {
          select: { tagihanId: true },
        },
      },
    });

    if (!payment) throw new Error("PAYMENT_NOT_FOUND");
    if (payment.status !== StatusPembayaran.PENDING) {
      throw new Error("PAYMENT_ALREADY_PROCESSED");
    }

    const now = new Date();
    const tagihanIds = payment.pembayaranTagihan.map((pt) => pt.tagihanId);

    if (payload.keputusan === "REJECT") {
      const updated = await tx.pembayaran.update({
        where: { id },
        data: {
          status: StatusPembayaran.GAGAL,
          diverifikasiOleh,
          diverifikasiPada: now,
          catatanVerifikasi,
        },
        select: { id: true, status: true, catatanVerifikasi: true, diverifikasiPada: true },
      });

      await tx.tagihan.updateMany({
        where: { id: { in: tagihanIds }, status: StatusTagihan.MENUNGGU_VERIFIKASI },
        data: { status: StatusTagihan.BELUM_BAYAR },
      });

      await recordAuditLog(tx, {
        actorId: diverifikasiOleh,
        actorRole: auditContext?.actorRole ?? null,
        rwId: payment.kartuKeluarga.rt.rwId,
        rtId: payment.kartuKeluarga.rtId,
        aksi: "PAYMENT_REJECTED",
        entitas: "pembayaran",
        entitasId: updated.id,
        ringkasan: `Menolak bukti pembayaran manual: ${catatanVerifikasi}`,
        dataBaru: { status: updated.status, catatanVerifikasi },
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return updated;
    }

    // APPROVE: tandai pembayaran BERHASIL, tagihan LUNAS, & catat ke buku kas
    const updated = await tx.pembayaran.update({
      where: { id },
      data: {
        status: StatusPembayaran.BERHASIL,
        dibayarPada: payment.manual?.tanggalTransfer ?? now,
        diverifikasiOleh,
        diverifikasiPada: now,
        catatanVerifikasi,
      },
      select: { id: true, status: true, dibayarPada: true, diverifikasiPada: true },
    });

    await tx.tagihan.updateMany({
      where: { id: { in: tagihanIds }, status: StatusTagihan.MENUNGGU_VERIFIKASI },
      data: { status: StatusTagihan.LUNAS, lunasPada: now },
    });

    const kategoriIuran = await tx.kategoriTransaksi.findFirst({
      where: { rtId: null, kode: "IURAN_WARGA", arah: ArahTransaksi.MASUK },
      select: { id: true },
    });
    if (!kategoriIuran) throw new Error("DEFAULT_CATEGORY_NOT_FOUND");

    await tx.transaksiKas.create({
      data: {
        rtId: payment.kartuKeluarga.rtId,
        tanggal: payment.manual?.tanggalTransfer ?? now,
        kategoriId: kategoriIuran.id,
        nominal: payment.totalBayar,
        deskripsi: `Penerimaan iuran warga (${tagihanIds.length} tagihan)`,
        pembayaranId: payment.id,
        berkasId: payment.manual?.berkasId ?? null,
        dicatatOleh: diverifikasiOleh,
      },
    });

    await recordAuditLog(tx, {
      actorId: diverifikasiOleh,
      actorRole: auditContext?.actorRole ?? null,
      rwId: payment.kartuKeluarga.rt.rwId,
      rtId: payment.kartuKeluarga.rtId,
      aksi: "PAYMENT_VERIFIED",
      entitas: "pembayaran",
      entitasId: updated.id,
      ringkasan: `Menyetujui pembayaran manual senilai Rp${Number(payment.totalBayar)}`,
      dataBaru: {
        status: updated.status,
        totalBayar: Number(payment.totalBayar),
        tagihanIds,
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return updated;
  });
}