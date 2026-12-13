import { NextResponse } from "next/server";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { stopSubscriptionSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { stopLanggananIuran } from "@/services/finance/subscription/stop-subscription";
import { financeErrorResponse } from "../../../_lib/errors";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("iuran:manage");
    const { id } = await context.params;

    const sub = await prisma.langgananIuran.findUnique({
      where: { id },
      select: {
        id: true,
        kartuKeluarga: { select: { rtId: true, rt: { select: { rwId: true } } } },
      },
    });
    if (!sub) throw new Error("SUBSCRIPTION_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("iuran:manage", {
      rtId: sub.kartuKeluarga.rtId,
      rwId: sub.kartuKeluarga.rt.rwId,
    });

    const parsed = await parseJsonBody(req, stopSubscriptionSchema);
    if (!parsed.success) return parsed.response;

    const updated = await stopLanggananIuran(
      id,
      parsed.data,
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Langganan iuran berhasil dihentikan", data: updated },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "PATCH /api/finance/subscriptions/[id]/stop",
      "Gagal menghentikan langganan iuran"
    );
  }
}