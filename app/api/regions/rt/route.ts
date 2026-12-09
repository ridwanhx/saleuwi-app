import { extractAuditContext } from "@/lib/audit-context";
import { getScopeFilters, requirePermission } from "@/lib/authorize";
import { createRt } from "@/services/region/rt/create-rt";
import { retrieveRts } from "@/services/region/rt/retrieve-rt";
import { parseNomor, respond } from "../_lib";

export const GET = (req: Request) =>
  respond("GET /api/regions/rt", "Berhasil mengambil data RT", async () => {
    const { user, matchedRoles } = await requirePermission("regions:read");
    const scope = getScopeFilters(user, matchedRoles);
    const rwId = new URL(req.url).searchParams.get("rwId") ?? undefined;

    return retrieveRts({ rwId, scope });
  });

export const POST = (req: Request) =>
  respond(
    "POST /api/regions/rt",
    "Data RT berhasil ditambahkan",
    async () => {
      await requirePermission("regions:manage");

      const body = await req.json();
      const rwId = String(body.rwId ?? "").trim();
      if (!rwId) throw new Error("RW_ID_REQUIRED");

      const { user, matchedRoles } = await requirePermission("regions:manage", { rwId });

      return createRt(
        {
          rwId,
          nomor: parseNomor(body.nomor),
          nama: body.nama == null ? null : String(body.nama),
        },
        extractAuditContext(req, user, matchedRoles)
      );
    },
    201
  );