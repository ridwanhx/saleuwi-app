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

  const bills = await prisma.tagihan.findMany({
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
  const orderId = `SLW-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;

  const charge = await createMidtransQrisCharge({
    orderId,
    grossAmount: Number(totalBayar),
  });

  return await prisma.$transaction(async (tx) => {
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
            transactionId: charge.transactionId,
            paymentType: "qris",
            grossAmount: totalBayar,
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
      entitasId: created.id,
      ringkasan: `Membuat transaksi QRIS ${orderId} untuk ${bills.length} tagihan`,
      dataBaru: {
        orderId,
        totalBayar: Number(created.totalBayar),
        tagihanIds: uniqueTagihanIds,
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return {
      ...created,
      totalBayar: Number(created.totalBayar),
    };
  });
}