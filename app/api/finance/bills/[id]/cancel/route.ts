import { NextResponse } from "next/server";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { cancelBillSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { cancelTagihan } from "@/services/finance/billing/cancel-bill";
import { financeErrorResponse } from "../../../_lib/errors";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("tagihan:manage");

    const { id } = await context.params;
    const parsed = await parseJsonBody(req, cancelBillSchema);
    if (!parsed.success) return parsed.response;

    const target = await prisma.tagihan.findUnique({
      where: { id },
      select: {
        id: true,
        kartuKeluarga: {
          select: { rtId: true, rt: { select: { rwId: true } } },
        },
      },
    });
    if (!target) throw new Error("TAGIHAN_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("tagihan:manage", {
      rtId: target.kartuKeluarga.rtId,
      rwId: target.kartuKeluarga.rt.rwId,
    });

    const auditCtx = extractAuditContext(req, user, matchedRoles);
    const result = await cancelTagihan(id, parsed.data, {
    ...auditCtx,
    actorId: user.id,
    });

    return NextResponse.json(
      {
        status: true,
        message: "Tagihan berhasil dibatalkan",
        data: result,
      },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "PATCH /api/finance/bills/[id]/cancel",
      "Gagal membatalkan tagihan"
    );
  }
}