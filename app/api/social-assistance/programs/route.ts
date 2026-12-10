import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import { createProgram } from "@/services/social-assistance/program/create-program";
import { retrievePrograms } from "@/services/social-assistance/program/retrieve-programs";
import { respond } from "../_lib";

export const GET = (req: Request) =>
  respond("GET /api/social-assistance/programs", "Berhasil mengambil daftar program bansos", async () => {
    await requirePermission("bansos:read");

    const { searchParams } = new URL(req.url);
    const onlyActive = searchParams.get("onlyActive") === "true";
    const search = searchParams.get("search") ?? undefined;

    return retrievePrograms({ onlyActive, search });
  });

export const POST = (req: Request) =>
  respond(
    "POST /api/social-assistance/programs",
    "Program bansos berhasil ditambahkan",
    async () => {
      const { user, matchedRoles } = await requirePermission("bansos:manage");
      const body = await req.json();

      return createProgram(
        {
          nama: String(body.nama ?? ""),
          penyelenggara: body.penyelenggara == null ? null : String(body.penyelenggara),
          deskripsi: body.deskripsi == null ? null : String(body.deskripsi),
          isAktif: typeof body.isAktif === "boolean" ? body.isAktif : undefined,
        },
        extractAuditContext(req, user, matchedRoles)
      );
    },
    201
  );