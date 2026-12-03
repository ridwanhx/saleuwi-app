import { deleteRw } from "@/services/region/rw/delete-rw";
import { retrieveRwById } from "@/services/region/rw/retrieve-rw-by-id";
import { updateRw } from "@/services/region/rw/update-rw";
import { respond, strings, RW_FIELDS, type RouteContext } from "../../_lib";

export const GET = (_req: Request, { params }: RouteContext) =>
  respond("GET /api/regions/rw/[id]", "Berhasil mengambil detail RW", async () =>
    retrieveRwById((await params).id)
  );

export const PATCH = (req: Request, { params }: RouteContext) =>
  respond("PATCH /api/regions/rw/[id]", "Data RW berhasil diperbarui", async () =>
    updateRw((await params).id, strings(await req.json(), RW_FIELDS))
  );

export const DELETE = (_req: Request, { params }: RouteContext) =>
  respond("DELETE /api/regions/rw/[id]", "Data RW berhasil dihapus", async () =>
    deleteRw((await params).id)
  );
