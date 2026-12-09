import { extractAuditContext } from "@/lib/audit-context";
import { getScopeFilters, requirePermission } from "@/lib/authorize";
import { createRw } from "@/services/region/rw/create-rw";
import { retrieveRws } from "@/services/region/rw/retrieve-rw";
import { respond, RW_FIELDS, strings } from "../_lib";

export async function GET() {
  return respond("GET /api/regions/rw", "Berhasil mengambil data RW", async () => {
    const { user, matchedRoles } = await requirePermission("regions:read");
    const scope = getScopeFilters(user, matchedRoles);
    return retrieveRws({ scope });
  });
}

export async function POST(req: Request) {
  return respond(
    "POST /api/regions/rw",
    "Data RW berhasil ditambahkan",
    async () => {
      const { user, matchedRoles } = await requirePermission("regions:manage");
      return createRw(
        strings(await req.json(), RW_FIELDS, ""),
        extractAuditContext(req, user, matchedRoles)
      );
    },
    201
  );
}