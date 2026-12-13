import { NextResponse } from "next/server";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { updateJenisIuranSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { softDeleteJenisIuran } from "@/services/finance/dues-type/delete-dues-type";
import { retrieveJenisIuranById } from "@/services/finance/dues-type/retrieve-dues-type-by-id";
import { updateJenisIuran } from "@/services/finance/dues-type/update-dues-type";
import { financeErrorResponse } from "../../_lib/errors";

async function getDuesTypeScope(id: string) {
  const item = await prisma.jenisIuran.findFirst({
    where: { id, deletedAt: null },
    select: { id: true, rtId: true, rt: { select: { rwId: true } } },
  });
  if (!item) throw new Error("DUES_TYPE_NOT_FOUND");
  return { rtId: item.rtId, rwId: item.rt.rwId };
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("iuran:read");
    const { id } = await context.params;

    const item = await retrieveJenisIuranById(id);
    await requirePermission("iuran:read", { rtId: item.rtId, rwId: item.rt.rwId });

    return NextResponse.json(
      { status: true, message: "Berhasil mengambil detail jenis iuran", data: item },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "GET /api/finance/dues-types/[id]",
      "Gagal mengambil detail jenis iuran"
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("iuran:manage");
    const { id } = await context.params;
    const scope = await getDuesTypeScope(id);
    const { user, matchedRoles } = await requirePermission("iuran:manage", scope);

    const parsed = await parseJsonBody(req, updateJenisIuranSchema);
    if (!parsed.success) return parsed.response;

    const updated = await updateJenisIuran(
      id,
      parsed.data,
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Jenis iuran berhasil diperbarui", data: updated },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "PATCH /api/finance/dues-types/[id]",
      "Gagal memperbarui jenis iuran"
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("iuran:manage");
    const { id } = await context.params;
    const scope = await getDuesTypeScope(id);
    const { user, matchedRoles } = await requirePermission("iuran:manage", scope);

    const deleted = await softDeleteJenisIuran(
      id,
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Jenis iuran berhasil dihapus", data: deleted },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "DELETE /api/finance/dues-types/[id]",
      "Gagal menghapus jenis iuran"
    );
  }
}