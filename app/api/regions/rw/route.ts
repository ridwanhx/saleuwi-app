import { createRw, retrieveRws } from "@/services/region.service";
import { respond, strings, RW_FIELDS } from "../_lib";

export const GET = () =>
  respond("GET /api/regions/rw", "Berhasil mengambil data RW", retrieveRws);

export const POST = (req: Request) =>
  respond(
    "POST /api/regions/rw",
    "Data RW berhasil ditambahkan",
    async () => createRw(strings(await req.json(), RW_FIELDS, "")),
    201
  );
