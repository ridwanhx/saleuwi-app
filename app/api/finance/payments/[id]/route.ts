import { NextResponse } from "next/server";
import { hasPermission, requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { normalizeUuid } from "@/services/finance/_lib";
import { retrievePaymentById } from "@/services/finance/payment/retrieve-payment-by-id";
import { financeErrorResponse } from "../../_lib/errors";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: RouteContext) {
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

    // Verifikasi scope wilayah/KK sebelum mendekripsi noKkEnc
    const { user } = await requirePermission("pembayaran:read", {
      kkId: target.kkId,
      rtId: target.kartuKeluarga.rtId,
      rwId: target.kartuKeluarga.rt.rwId,
    });

    const maskNoKk = !hasPermission(user, "residents:read_sensitive");
    const data = await retrievePaymentById(paymentId, { maskNoKk });

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil detail pembayaran",
        data,
      },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "GET /api/finance/payments/[id]",
      "Gagal mengambil detail pembayaran"
    );
  }
}