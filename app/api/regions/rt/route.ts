import { createRt } from "@/services/region/rt/create-rt";
import { retrieveRts } from "@/services/region/rt/retrieve-rt";
import { parseNomor, respond } from "../_lib";

export const GET = (req: Request) =>
  respond("GET /api/regions/rt", "Berhasil mengambil data RT", async () =>
    retrieveRts({ rwId: new URL(req.url).searchParams.get("rwId") ?? undefined })
  );

export const POST = (req: Request) =>
  respond(
    "POST /api/regions/rt",
    "Data RT berhasil ditambahkan",
    async () => {
      const body = await req.json();
      return createRt({
        rwId: String(body.rwId ?? ""),
        nomor: parseNomor(body.nomor),
        nama: body.nama == null ? null : String(body.nama),
      });
    },
    201
  );
