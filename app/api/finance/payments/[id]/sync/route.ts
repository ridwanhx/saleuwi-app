import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { normalizeUuid } from "@/services/finance/_lib";
import { syncMidtransPayment } from "@/services/finance/payment/sync-midtrans-payment";
import { financeErrorResponse } from "../../../_lib/errors";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_req: Request, { params }: RouteContext) {
  try {
    await requirePermission("pembayaran:read");

    const { id } = await params;
    const paymentId = normalizeUuid(id, "PAYMENT_ID_REQUIRED");

    const target = await prisma.pembayaran.findFirst({
      where: {
        id: paymentId,
        kartuKeluarga: { deletedAt: null },
      },
      select: {
        kkId: true,
        kartuKeluarga: {
          select: { rtId: true, rt: { select: { rwId: true } } },
        },
      },
    });
    if (!target) throw new Error("PAYMENT_NOT_FOUND");

    await requirePermission("pembayaran:read", {
      kkId: target.kkId,
      rtId: target.kartuKeluarga.rtId,
      rwId: target.kartuKeluarga.rt.rwId,
    });

    const result = await syncMidtransPayment(paymentId);

    const message = result.synced
      ? `Status pembayaran diperbarui (${result.transactionStatus}).`
      : result.outcome === "DUPLIKAT"
        ? "Status pembayaran sudah sesuai dengan Midtrans."
        : "Pembayaran masih menunggu di Midtrans.";

    return NextResponse.json(
      { status: true, message, data: result },
      { status: 200 },
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "POST /api/finance/payments/[id]/sync",
      "Gagal menyinkronkan status pembayaran Midtrans",
    );
  }
}