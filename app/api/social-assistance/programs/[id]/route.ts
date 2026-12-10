import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import { updateProgram } from "@/services/social-assistance/program/update-program";
import { respond, type RouteContext } from "../../_lib";

export const PATCH = (req: Request, { params }: RouteContext) =>
  respond("PATCH /api/social-assistance/programs/[id]", "Program bansos berhasil diperbarui", async () => {
    const { user, matchedRoles } = await requirePermission("bansos:manage");
    const { id } = await params;
    const body = await req.json();

    return updateProgram(
      id,
      {
        ...(body.nama !== undefined ? { nama: String(body.nama ?? "") } : {}),
        ...(body.penyelenggara !== undefined
          ? { penyelenggara: body.penyelenggara == null ? null : String(body.penyelenggara) }
          : {}),
        ...(body.deskripsi !== undefined
          ? { deskripsi: body.deskripsi == null ? null : String(body.deskripsi) }
          : {}),
        ...(typeof body.isAktif === "boolean" ? { isAktif: body.isAktif } : {}),
      },
      extractAuditContext(req, user, matchedRoles)
    );
  });