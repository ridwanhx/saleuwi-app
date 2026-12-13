import { NextResponse } from "next/server";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { createQrisPaymentSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { createQrisPayment } from "@/services/finance/payment/create-qris-payment";
import { financeErrorResponse } from "../../_lib/errors";

export async function POST(req: Request) {
  try {
    await requirePermission("pembayaran:create");

    const parsed = await parseJsonBody(req, createQrisPaymentSchema);
    if (!parsed.success) return parsed.response;

    const kk = await prisma.kartuKeluarga.findFirst({
      where: { id: parsed.data.kkId, deletedAt: null },
      select: { id: true, rtId: true, rt: { select: { rwId: true } } },
    });
    if (!kk) throw new Error("KK_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("pembayaran:create", {
      kkId: kk.id,
      rtId: kk.rtId,
      rwId: kk.rt.rwId,
    });

    const created = await createQrisPayment(
      { ...parsed.data, diajukanOleh: user.id },
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Transaksi QRIS berhasil dibuat", data: created },
      { status: 201 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "POST /api/finance/payments/qris",
      "Gagal membuat transaksi QRIS"
    );
  }
}