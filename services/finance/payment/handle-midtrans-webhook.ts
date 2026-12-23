import { Prisma } from "@/app/generated/prisma/client";
import {
  ArahTransaksi,
  StatusPembayaran,
  StatusTagihan,
} from "@/app/generated/prisma/enums";
import { verifyMidtransSignature } from "@/lib/midtrans";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { recordOutboxEvent } from "@/services/outbox.service";
import { ensureDefaultKategoriTransaksi } from "../transaction-category/default-categories";

export type MidtransWebhookPayload = {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  fraud_status?: string;
  transaction_id?: string;
  settlement_time?: string;
};

export async function handleMidtransWebhook(payload: MidtransWebhookPayload) {
  const {
    order_id: orderId,
    status_code: statusCode,
    gross_amount: grossAmount,
    signature_key: signatureKey,
    transaction_status: transactionStatus,
    fraud_status: fraudStatus,
    transaction_id: transactionId,
    settlement_time: settlementTimeRaw,
  } = payload;

  const signatureValid = verifyMidtransSignature({
    orderId,
    statusCode,
    grossAmount,
    signatureKey,
  });

  if (!signatureValid) {
    await prisma.midtransNotifikasiLog
      .create({
        data: {
          orderId,
          statusCode,
          transactionStatus,
          signatureValid: false,
          payload: payload as unknown as Prisma.InputJsonValue,
          hasil: "DITOLAK",
        },
      })
      .catch(() => undefined);
    throw new Error("INVALID_MIDTRANS_SIGNATURE");
  }

  const existingLog = await prisma.midtransNotifikasiLog.findUnique({
    where: {
      orderId_statusCode_transactionStatus: {
        orderId,
        statusCode,
        transactionStatus,
      },
    },
    select: { id: true, hasil: true },
  });

  if (existingLog && existingLog.hasil === "DIPROSES") {
    return { orderId, outcome: "DUPLIKAT" as const };
  }

  await ensureDefaultKategoriTransaksi();

  return await prisma.$transaction(async (tx) => {
    const midtrans = await tx.pembayaranMidtrans.findUnique({
      where: { orderId },
      select: {
        pembayaranId: true,
        pembayaran: {
          select: {
            id: true,
            kkId: true,
            status: true,
            totalBayar: true,
            diajukanOleh: true,
            kartuKeluarga: {
              select: { rtId: true, rt: { select: { rwId: true } } },
            },
            pembayaranTagihan: { select: { tagihanId: true } },
            transaksiKas: {
              select: {
                id: true,
                koreksi: { select: { id: true }, take: 1 },
              },
            },
          },
        },
      },
    });

    if (!midtrans) throw new Error("PAYMENT_NOT_FOUND");

    const payment = midtrans.pembayaran;
    const tagihanIds = payment.pembayaranTagihan.map((pt) => pt.tagihanId);

    const isSettled =
      transactionStatus === "settlement" ||
      (transactionStatus === "capture" && fraudStatus === "accept");
    const isExpired = transactionStatus === "expire";
    const isCancelled = transactionStatus === "cancel";
    const isDenied = transactionStatus === "deny";
    const isRefunded =
      transactionStatus === "refund" || transactionStatus === "partial_refund";

    // Jika pembayaran sudah BERHASIL sebelumnya, abaikan notifikasi susulan KECUALI refund
    if (payment.status === StatusPembayaran.BERHASIL && !isRefunded) {
      await tx.midtransNotifikasiLog.upsert({
        where: {
          orderId_statusCode_transactionStatus: {
            orderId,
            statusCode,
            transactionStatus,
          },
        },
        update: { hasil: "DUPLIKAT", diprosesPada: new Date() },
        create: {
          orderId,
          statusCode,
          transactionStatus,
          signatureValid: true,
          payload: payload as unknown as Prisma.InputJsonValue,
          diprosesPada: new Date(),
          hasil: "DUPLIKAT",
        },
      });
      return { orderId, outcome: "DUPLIKAT" as const };
    }

    const now = new Date();
    const settlementTime = settlementTimeRaw
      ? new Date(settlementTimeRaw.replace(" ", "T") + "+07:00")
      : now;

    await tx.pembayaranMidtrans.update({
      where: { pembayaranId: payment.id },
      data: {
        transactionId: transactionId ?? undefined,
        transactionStatus,
        fraudStatus: fraudStatus ?? null,
        settlementTime: isSettled ? settlementTime : undefined,
        responsTerakhir: payload as unknown as Prisma.InputJsonValue,
      },
    });

    if (isSettled) {
      await tx.pembayaran.update({
        where: { id: payment.id },
        data: {
          status: StatusPembayaran.BERHASIL,
          dibayarPada: settlementTime,
        },
      });

      await tx.tagihan.updateMany({
        where: { id: { in: tagihanIds } },
        data: { status: StatusTagihan.LUNAS, lunasPada: now },
      });

      if (!payment.transaksiKas) {
        const kategoriIuran = await tx.kategoriTransaksi.findFirst({
          where: { rtId: null, kode: "IURAN_WARGA", arah: ArahTransaksi.MASUK },
          select: { id: true },
        });
        if (!kategoriIuran) throw new Error("DEFAULT_CATEGORY_NOT_FOUND");

        await tx.transaksiKas.create({
          data: {
            rtId: payment.kartuKeluarga.rtId,
            tanggal: settlementTime,
            kategoriId: kategoriIuran.id,
            nominal: payment.totalBayar,
            deskripsi: `Pembayaran QRIS ${orderId} (${tagihanIds.length} tagihan)`,
            pembayaranId: payment.id,
            dicatatOleh: payment.diajukanOleh,
          },
        });
      }

      await recordAuditLog(tx, {
        actorId: null,
        actorRole: "SYSTEM_WEBHOOK",
        rwId: payment.kartuKeluarga.rt.rwId,
        rtId: payment.kartuKeluarga.rtId,
        aksi: "PAYMENT_SETTLED_MIDTRANS",
        entitas: "pembayaran",
        entitasId: payment.id,
        ringkasan: `Pembayaran QRIS ${orderId} lunas (Rp${Number(payment.totalBayar)})`,
        dataBaru: { orderId, transactionId, tagihanIds },
      });

      await recordOutboxEvent(tx, {
        eventType: "payment.settled",
        aggregateId: payment.id,
        rwId: payment.kartuKeluarga.rt.rwId,
        rtId: payment.kartuKeluarga.rtId,
        payload: {
          pembayaranId: payment.id,
          kkId: payment.kkId,
          orderId,
          totalBayar: Number(payment.totalBayar),
          tagihanIds,
        },
      });
    } else if (isRefunded) {
      await tx.pembayaran.update({
        where: { id: payment.id },
        data: { status: StatusPembayaran.DIBATALKAN },
      });

      await tx.tagihan.updateMany({
        where: {
          id: { in: tagihanIds },
          status: { in: [StatusTagihan.LUNAS, StatusTagihan.MENUNGGU_VERIFIKASI] },
        },
        data: { status: StatusTagihan.BELUM_BAYAR, lunasPada: null },
      });

      // Catat entri pembalik (KOREKSI_KELUAR) bila transaksi kas masuk sudah tercatat dan belum pernah dikoreksi
      if (payment.transaksiKas && payment.transaksiKas.koreksi.length === 0) {
        const kategoriKoreksiKeluar = await tx.kategoriTransaksi.findFirst({
          where: {
            rtId: null,
            kode: "KOREKSI_KELUAR",
            arah: ArahTransaksi.KELUAR,
          },
          select: { id: true },
        });
        if (!kategoriKoreksiKeluar) throw new Error("DEFAULT_CATEGORY_NOT_FOUND");

        await tx.transaksiKas.create({
          data: {
            rtId: payment.kartuKeluarga.rtId,
            tanggal: now,
            kategoriId: kategoriKoreksiKeluar.id,
            nominal: payment.totalBayar,
            deskripsi: `Refund pembayaran QRIS ${orderId} (${transactionStatus})`,
            koreksiDariId: payment.transaksiKas.id,
            dicatatOleh: payment.diajukanOleh,
          },
        });
      }

      await recordAuditLog(tx, {
        actorId: null,
        actorRole: "SYSTEM_WEBHOOK",
        rwId: payment.kartuKeluarga.rt.rwId,
        rtId: payment.kartuKeluarga.rtId,
        aksi: "PAYMENT_REFUNDED_MIDTRANS",
        entitas: "pembayaran",
        entitasId: payment.id,
        ringkasan: `Refund pembayaran QRIS ${orderId} (${transactionStatus}) sebesar Rp${Number(payment.totalBayar)}`,
        dataBaru: {
          orderId,
          transactionId,
          transactionStatus,
          tagihanIds,
          koreksiDariId: payment.transaksiKas?.id ?? null,
        },
      });
    } else if (isExpired || isCancelled || isDenied) {
      const nextStatus = isExpired
        ? StatusPembayaran.KEDALUWARSA
        : isCancelled
          ? StatusPembayaran.DIBATALKAN
          : StatusPembayaran.GAGAL;

      await tx.pembayaran.update({
        where: { id: payment.id },
        data: { status: nextStatus },
      });

      await tx.tagihan.updateMany({
        where: { id: { in: tagihanIds }, status: StatusTagihan.MENUNGGU_VERIFIKASI },
        data: { status: StatusTagihan.BELUM_BAYAR },
      });
    }

    await tx.midtransNotifikasiLog.upsert({
      where: {
        orderId_statusCode_transactionStatus: {
          orderId,
          statusCode,
          transactionStatus,
        },
      },
      update: { hasil: "DIPROSES", diprosesPada: now },
      create: {
        orderId,
        statusCode,
        transactionStatus,
        signatureValid: true,
        payload: payload as unknown as Prisma.InputJsonValue,
        diprosesPada: now,
        hasil: "DIPROSES",
      },
    });

    return { orderId, outcome: "DIPROSES" as const, transactionStatus };
  });
}