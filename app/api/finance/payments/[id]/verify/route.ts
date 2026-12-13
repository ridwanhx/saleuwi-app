import { NextResponse } from "next/server";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { verifyPaymentSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { verifyManualPayment } from "@/services/finance/payment/verify-manual-payment";
import { financeErrorResponse } from "../../../_lib/errors";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("pembayaran:verify");
    const { id } = await context.params;

    const payment = await prisma.pembayaran.findUnique({
      where: { id },
      select: {
        id: true,
        kartuKeluarga: { select: { rtId: true, rt: { select: { rwId: true } } } },
      },
    });
    if (!payment) throw new Error("PAYMENT_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("pembayaran:verify", {
      rtId: payment.kartuKeluarga.rtId,
      rwId: payment.kartuKeluarga.rt.rwId,
    });

    const parsed = await parseJsonBody(req, verifyPaymentSchema);
    if (!parsed.success) return parsed.response;

    const updated = await verifyManualPayment(
      id,
      {
        keputusan: parsed.data.keputusan,
        catatanVerifikasi: parsed.data.catatanVerifikasi,
        diverifikasiOleh: user.id,
      },
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      {
        status: true,
        message:
          parsed.data.keputusan === "APPROVE"
            ? "Pembayaran disetujui dan tercatat di buku kas"
            : "Pembayaran ditolak",
        data: updated,
      },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "PATCH /api/finance/payments/[id]/verify",
      "Gagal memverifikasi pembayaran"
    );
  }
}