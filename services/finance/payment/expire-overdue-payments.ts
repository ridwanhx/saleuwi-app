import {
  MetodePembayaran,
  StatusPembayaran,
  StatusTagihan,
} from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";

/** Tandai pembayaran Midtrans yang melewati expiryTime menjadi KEDALUWARSA & buka kembali tagihannya. */
export async function expireOverdueMidtransPayments() {
  const now = new Date();

  const overdue = await prisma.pembayaran.findMany({
    where: {
      metode: MetodePembayaran.QRIS_MIDTRANS,
      status: StatusPembayaran.PENDING,
      midtrans: {
        expiryTime: { lt: now },
      },
    },
    select: {
      id: true,
      pembayaranTagihan: { select: { tagihanId: true } },
    },
  });

  if (overdue.length === 0) return { expiredCount: 0 };

  let expiredCount = 0;

  for (const payment of overdue) {
    const updated = await prisma.$transaction(async (tx) => {
      const res = await tx.pembayaran.updateMany({
        where: { id: payment.id, status: StatusPembayaran.PENDING },
        data: { status: StatusPembayaran.KEDALUWARSA },
      });
      if (res.count === 0) return false;

      await tx.pembayaranMidtrans.update({
        where: { pembayaranId: payment.id },
        data: { transactionStatus: "expire" },
      });

      const tagihanIds = payment.pembayaranTagihan.map((pt) => pt.tagihanId);
      if (tagihanIds.length > 0) {
        await tx.tagihan.updateMany({
          where: {
            id: { in: tagihanIds },
            status: StatusTagihan.MENUNGGU_VERIFIKASI,
          },
          data: { status: StatusTagihan.BELUM_BAYAR },
        });
      }

      return true;
    });

    if (updated) expiredCount += 1;
  }

  return { expiredCount };
}