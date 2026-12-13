import { NextResponse } from "next/server";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { closeTarifIuranSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { closeTarifIuran } from "@/services/finance/dues-type/tariff";
import { financeErrorResponse } from "../../../_lib/errors";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ tarifId: string }> }
) {
  try {
    await requirePermission("iuran:manage");
    const { tarifId } = await context.params;

    const tarif = await prisma.tarifIuran.findUnique({
      where: { id: tarifId },
      select: {
        id: true,
        jenisIuran: { select: { rtId: true, rt: { select: { rwId: true } } } },
      },
    });
    if (!tarif) throw new Error("TARIF_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("iuran:manage", {
      rtId: tarif.jenisIuran.rtId,
      rwId: tarif.jenisIuran.rt.rwId,
    });

    const parsed = await parseJsonBody(req, closeTarifIuranSchema);
    if (!parsed.success) return parsed.response;

    const updated = await closeTarifIuran(
      tarifId,
      parsed.data.berlakuSampai,
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Masa berlaku tarif berhasil ditutup", data: updated },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "PATCH /api/finance/tariffs/[tarifId]/close",
      "Gagal menutup masa berlaku tarif"
    );
  }
}