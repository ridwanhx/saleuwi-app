import { NextResponse } from "next/server";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { generateMonthlyBillsSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { generateTagihanBulanan } from "@/services/finance/billing/generate-monthly-bills";
import { financeErrorResponse } from "../../_lib/errors";

export async function POST(req: Request) {
  try {
    await requirePermission("tagihan:manage");

    const parsed = await parseJsonBody(req, generateMonthlyBillsSchema);
    if (!parsed.success) return parsed.response;

    const rt = await prisma.rt.findUnique({
      where: { id: parsed.data.rtId },
      select: { id: true, rwId: true },
    });
    if (!rt) throw new Error("RT_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("tagihan:manage", {
      rtId: rt.id,
      rwId: rt.rwId,
    });

    const result = await generateTagihanBulanan(
      parsed.data,
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      {
        status: true,
        message: `Generate tagihan selesai (${result.createdCount} tagihan baru)`,
        data: result,
      },
      { status: 201 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "POST /api/finance/bills/generate",
      "Gagal melakukan generate tagihan bulanan"
    );
  }
}