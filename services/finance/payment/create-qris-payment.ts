import { randomUUID } from "node:crypto";
import {
  MetodePembayaran,
  StatusPembayaran,
  StatusTagihan,
} from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import { createMidtransQrisCharge } from "@/lib/midtrans";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { normalizeUuid } from "../_lib";

export async function createQrisPayment(
  payload: {
    kkId: string;
    tagihanIds: string[];
    diajukanOleh: string;
  },
  auditContext?: AuditContext
) {
  const kkId = normalizeUuid(payload.kkId, "KK_ID_REQUIRED");
  const diajukanOleh = normalizeUuid(payload.diajukanOleh, "USER_ID_REQUIRED");
  const uniqueTagihanIds = Array.from(
    new Set(payload.tagihanIds.map((id) => normalizeUuid(id, "TAGIHAN_ID_REQUIRED")))
  );
  if (uniqueTagihanIds.length === 0) throw new Error("TAGIHAN_IDS_REQUIRED");

  const kk = await prisma.kartuKeluarga.findFirst({
    where: { id: kkId, deletedAt: null },
    select: { id: true, rtId: true, rt: { select: { rwId: true } } },
  });
  if (!kk) throw new Error("KK_NOT_FOUND");

  const orderId = `SLW-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;

  // Kunci tagihan & buat PaymentAttempt (PENDING) secara atomik sebelum memanggil Midtrans
  const draft = await prisma.$transaction(async (tx) => {
    const bills = await tx.tagihan.findMany({
      where: {
        id: { in: uniqueTagihanIds },
        kkId,
        status: StatusTagihan.BELUM_BAYAR,
      },
      select: { id: true, nominal: true },
    });
    if (bills.length !== uniqueTagihanIds.length) {
      throw new Error("TAGIHAN_NOT_ELIGIBLE");
    }

    const totalBayar = bills.reduce((sum, b) => sum + b.nominal, BigInt(0));

    const locked = await tx.tagihan.updateMany({
      where: {
        id: { in: uniqueTagihanIds },
        kkId,
        status: StatusTagihan.BELUM_BAYAR,
      },
      data: { status: StatusTagihan.MENUNGGU_VERIFIKASI },
    });
    if (locked.count !== uniqueTagihanIds.length) {
      throw new Error("TAGIHAN_CONFLICT");
    }

    const created = await tx.pembayaran.create({
      data: {
        kkId,
        metode: MetodePembayaran.QRIS_MIDTRANS,
        status: StatusPembayaran.PENDING,
        totalBayar,
        biayaLayanan: BigInt(0),
        diajukanOleh,
        pembayaranTagihan: {
          create: bills.map((b) => ({
            tagihanId: b.id,
            nominalDialokasikan: b.nominal,
          })),
        },
        midtrans: {
          create: {
             orderId,
             paymentType: "qris",
             grossAmount: totalBayar,
            transactionStatus: "pending",
            expiryTime: new Date(Date.now() + 15 * 60 * 1000),
           },
        },
      },
      select: { id: true, kkId: true, totalBayar: true },
    });

    return {
      pembayaranId: created.id,
      totalBayar: created.totalBayar,
      billCount: bills.length,
    };
  });

  // Panggil API Midtrans di luar transaksi DB; rollback status bila gagal
  let charge: Awaited<ReturnType<typeof createMidtransQrisCharge>>;
  try {
    charge = await createMidtransQrisCharge({
      orderId,
      grossAmount: Number(draft.totalBayar),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "UNKNOWN_ERROR";
    await prisma.$transaction(async (tx) => {
      await tx.pembayaran.update({
        where: { id: draft.pembayaranId },
        data: {
          status: StatusPembayaran.GAGAL,
          catatanVerifikasi: `Gagal membuat charge Midtrans: ${reason}`.slice(0, 500),
        },
      });
      await tx.pembayaranMidtrans.update({
        where: { pembayaranId: draft.pembayaranId },
        data: { transactionStatus: "failed" },
      });
      await tx.tagihan.updateMany({
        where: {
          id: { in: uniqueTagihanIds },
          kkId,
          status: StatusTagihan.MENUNGGU_VERIFIKASI,
        },
        data: { status: StatusTagihan.BELUM_BAYAR },
      });
      await recordAuditLog(tx, {
        actorId: diajukanOleh,
        actorRole: auditContext?.actorRole ?? null,
        rwId: kk.rt.rwId,
        rtId: kk.rtId,
        aksi: "QRIS_PAYMENT_FAILED",
        entitas: "pembayaran",
        entitasId: draft.pembayaranId,
        ringkasan: `Gagal membuat charge QRIS ${orderId}: ${reason}`.slice(0, 255),
        dataBaru: { orderId, tagihanIds: uniqueTagihanIds, reason },
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });
    });
    throw error;
  }

  // Simpan detail QR dari Midtrans & catat audit log
  return await prisma.$transaction(async (tx) => {
    const updated = await tx.pembayaran.update({
      where: { id: draft.pembayaranId },
      data: {
        midtrans: {
          update: {
            transactionId: charge.transactionId,
            transactionStatus: charge.transactionStatus,
            qrString: charge.qrString,
            qrUrl: charge.qrUrl,
            expiryTime: charge.expiryTime,
            responsTerakhir: charge.raw,
          },
        },
      },
      select: {
        id: true,
        kkId: true,
        metode: true,
        status: true,
        totalBayar: true,
        midtrans: {
          select: {
            orderId: true,
            qrString: true,
            qrUrl: true,
            expiryTime: true,
          },
        },
      },
    });

    await recordAuditLog(tx, {
      actorId: diajukanOleh,
      actorRole: auditContext?.actorRole ?? null,
      rwId: kk.rt.rwId,
      rtId: kk.rtId,
      aksi: "QRIS_PAYMENT_CREATED",
      entitas: "pembayaran",
      entitasId: updated.id,
      ringkasan: `Membuat transaksi QRIS ${orderId} untuk ${draft.billCount} tagihan`,
      dataBaru: {
        orderId,
        totalBayar: Number(updated.totalBayar),
        tagihanIds: uniqueTagihanIds,
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return {
      ...updated,
      totalBayar: Number(updated.totalBayar),
      snapToken: charge.snapToken,
    };
  });
}