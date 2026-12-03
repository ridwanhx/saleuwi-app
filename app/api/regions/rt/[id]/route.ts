import { deleteRt } from "@/services/region/rt/delete-rt";
import { retrieveRtById } from "@/services/region/rt/retrieve-rt-by-id";
import { updateRt } from "@/services/region/rt/update-rt";
import { parseNomor, respond, type RouteContext } from "../../_lib";

export const GET = (_req: Request, { params }: RouteContext) =>
  respond("GET /api/regions/rt/[id]", "Berhasil mengambil detail RT", async () =>
    retrieveRtById((await params).id)
  );

export const PATCH = (req: Request, { params }: RouteContext) =>
  respond("PATCH /api/regions/rt/[id]", "Data RT berhasil diperbarui", async () => {
    const body = await req.json();
    return updateRt((await params).id, {
      ...(body.rwId !== undefined && { rwId: String(body.rwId) }),
      ...(body.nomor !== undefined && { nomor: parseNomor(body.nomor) }),
      ...(body.nama !== undefined && { nama: body.nama === null ? null : String(body.nama) }),
    });
  });

export const DELETE = (_req: Request, { params }: RouteContext) =>
  respond("DELETE /api/regions/rt/[id]", "Data RT berhasil dihapus", async () =>
    deleteRt((await params).id)
  );
