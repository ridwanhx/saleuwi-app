import { extractAuditContext } from "@/lib/audit-context";
import { getScopeFilters, hasPermission, requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { deleteRw } from "@/services/region/rw/delete-rw";
import { retrieveRwById } from "@/services/region/rw/retrieve-rw-by-id";
import { updateRw } from "@/services/region/rw/update-rw";
import { respond, RW_FIELDS, strings, type RouteContext } from "../../_lib";

export const GET = (_req: Request, { params }: RouteContext) =>
  respond("GET /api/regions/rw/[id]", "Berhasil mengambil detail RW", async () => {
    const { user, matchedRoles } = await requirePermission("regions:read");
    const { id } = await params;
    const rwId = id.trim();
    const scope = getScopeFilters(user, matchedRoles);

    const allowedAsRw = hasPermission(user, "regions:read", { rwId });
    const allowedAsRtParent =
      scope.rtIds.length > 0 &&
      (await prisma.rt.count({ where: { id: { in: scope.rtIds }, rwId } })) > 0;

    if (!allowedAsRw && !allowedAsRtParent) throw new Error("FORBIDDEN");

    return retrieveRwById(rwId);
  });

export const PATCH = (req: Request, { params }: RouteContext) =>
  respond("PATCH /api/regions/rw/[id]", "Data RW berhasil diperbarui", async () => {
    const { id } = await params;
    const rwId = id.trim();
    const { user, matchedRoles } = await requirePermission("regions:manage", { rwId });

    return updateRw(
      rwId,
      strings(await req.json(), RW_FIELDS),
      extractAuditContext(req, user, matchedRoles)
    );
  });

export const DELETE = (req: Request, { params }: RouteContext) =>
  respond("DELETE /api/regions/rw/[id]", "Data RW berhasil dihapus", async () => {
    const { id } = await params;
    const rwId = id.trim();
    const { user, matchedRoles } = await requirePermission("regions:manage", { rwId });

    return deleteRw(rwId, extractAuditContext(req, user, matchedRoles));
  });