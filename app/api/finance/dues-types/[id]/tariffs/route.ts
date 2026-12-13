import { NextResponse } from "next/server";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { addTarifIuranSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { addTarifIuran } from "@/services/finance/dues-type/tariff";
import { financeErrorResponse } from "../../../_lib/errors";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("iuran:manage");
    const { id } = await context.params;

    const item = await prisma.jenisIuran.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, rtId: true, rt: { select: { rwId: true } } },
    });
    if (!item) throw new Error("DUES_TYPE_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("iuran:manage", {
      rtId: item.rtId,
      rwId: item.rt.rwId,
    });

    const parsed = await parseJsonBody(req, addTarifIuranSchema);
    if (!parsed.success) return parsed.response;

    const created = await addTarifIuran(
      id,
      parsed.data,
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Tarif iuran berhasil ditambahkan", data: created },
      { status: 201 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "POST /api/finance/dues-types/[id]/tariffs",
      "Gagal menambahkan tarif iuran"
    );
  }
}