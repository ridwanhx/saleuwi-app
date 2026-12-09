import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { deleteRt } from "@/services/region/rt/delete-rt";
import { retrieveRtById } from "@/services/region/rt/retrieve-rt-by-id";
import { updateRt } from "@/services/region/rt/update-rt";
import { parseNomor, respond, type RouteContext } from "../../_lib";

export const GET = (_req: Request, { params }: RouteContext) =>
  respond("GET /api/regions/rt/[id]", "Berhasil mengambil detail RT", async () => {
    await requirePermission("regions:read");

    const rtId = (await params).id.trim();
    const rt = await retrieveRtById(rtId);

    await requirePermission("regions:read", { rtId: rt.id, rwId: rt.rwId });
    return rt;
  });

export const PATCH = (req: Request, { params }: RouteContext) =>
  respond("PATCH /api/regions/rt/[id]", "Data RT berhasil diperbarui", async () => {
    await requirePermission("regions:manage");

    const rtId = (await params).id.trim();
    if (!rtId) throw new Error("RT_ID_REQUIRED");

    const existing = await prisma.rt.findUnique({
      where: { id: rtId },
      select: { id: true, rwId: true },
    });
    if (!existing) throw new Error("RT_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("regions:manage", {
      rtId: existing.id,
      rwId: existing.rwId,
    });

    const body = await req.json();
    if (body.rwId !== undefined) {
      const nextRwId = String(body.rwId ?? "").trim();
      if (!nextRwId) throw new Error("RW_ID_REQUIRED");
      await requirePermission("regions:manage", { rwId: nextRwId });
    }

    return updateRt(
      rtId,
      {
        ...(body.rwId !== undefined && { rwId: String(body.rwId) }),
        ...(body.nomor !== undefined && { nomor: parseNomor(body.nomor) }),
        ...(body.nama !== undefined && { nama: body.nama === null ? null : String(body.nama) }),
      },
      extractAuditContext(req, user, matchedRoles)
    );
  });

export const DELETE = (req: Request, { params }: RouteContext) =>
  respond("DELETE /api/regions/rt/[id]", "Data RT berhasil dihapus", async () => {
    await requirePermission("regions:manage");

    const rtId = (await params).id.trim();
    if (!rtId) throw new Error("RT_ID_REQUIRED");

    const existing = await prisma.rt.findUnique({
      where: { id: rtId },
      select: { id: true, rwId: true },
    });
    if (!existing) throw new Error("RT_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("regions:manage", {
      rtId: existing.id,
      rwId: existing.rwId,
    });

    return deleteRt(rtId, extractAuditContext(req, user, matchedRoles));
  });