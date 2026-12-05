import { createRw } from "@/services/region/rw/create-rw";
import { retrieveRws } from "@/services/region/rw/retrieve-rw";
import { respond, strings, RW_FIELDS } from "../_lib";
import { getScopeFilters, requirePermission } from "@/lib/authorize";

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
      await requirePermission("regions:manage");
      return createRw(strings(await req.json(), RW_FIELDS, ""));
    },
    201
  );
}
