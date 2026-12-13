import { NextResponse } from "next/server";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { reverseCashTransactionSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { reverseCashTransaction } from "@/services/finance/ledger/create-cash-transaction";
import { financeErrorResponse } from "../../../_lib/errors";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("kas:manage");
    const { id } = await context.params;

    const trx = await prisma.transaksiKas.findUnique({
      where: { id },
      select: { id: true, rtId: true, rt: { select: { rwId: true } } },
    });
    if (!trx) throw new Error("TRANSACTION_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("kas:manage", {
      rtId: trx.rtId,
      rwId: trx.rt.rwId,
    });

    const parsed = await parseJsonBody(req, reverseCashTransactionSchema);
    if (!parsed.success) return parsed.response;

    const reversal = await reverseCashTransaction(
      id,
      { ...parsed.data, dicatatOleh: user.id },
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Transaksi pembalik berhasil dicatat", data: reversal },
      { status: 201 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "POST /api/finance/cash-book/[id]/reverse",
      "Gagal membuat transaksi pembalik"
    );
  }
}