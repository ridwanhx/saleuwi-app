import { StatusBansos } from "@/app/generated/prisma/enums";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import { retrieveRecipientById } from "@/services/social-assistance/recipient/retrieve-recipient-by-id";
import { updateRecipient } from "@/services/social-assistance/recipient/update-recipient";
import { getRecipientScope, respond, type RouteContext } from "../../_lib";

export const GET = (_req: Request, { params }: RouteContext) =>
  respond("GET /api/social-assistance/recipients/[id]", "Berhasil mengambil detail penerima bansos", async () => {
    await requirePermission("bansos:read");
    const { id } = await params;
    const target = await getRecipientScope(id);

    await requirePermission("bansos:read", target);
    return retrieveRecipientById(id);
  });

export const PATCH = (req: Request, { params }: RouteContext) =>
  respond("PATCH /api/social-assistance/recipients/[id]", "Data penerima bansos berhasil diperbarui", async () => {
    await requirePermission("bansos:manage");
    const { id } = await params;
    const target = await getRecipientScope(id);

    const { user, matchedRoles } = await requirePermission("bansos:manage", target);
    const body = await req.json();

    if (body.status !== undefined && !Object.values(StatusBansos).includes(body.status as StatusBansos)) {
      throw new Error("INVALID_STATUS");
    }

    return updateRecipient(
      id,
      {
        ...(body.periodeMulai !== undefined ? { periodeMulai: body.periodeMulai } : {}),
        ...(body.periodeSelesai !== undefined ? { periodeSelesai: body.periodeSelesai } : {}),
        ...(body.status !== undefined ? { status: body.status as StatusBansos } : {}),
        ...(body.noReferensi !== undefined
          ? { noReferensi: body.noReferensi == null ? null : String(body.noReferensi) }
          : {}),
        ...(body.berkasId !== undefined
          ? { berkasId: body.berkasId == null ? null : String(body.berkasId) }
          : {}),
        ...(body.catatan !== undefined
          ? { catatan: body.catatan == null ? null : String(body.catatan) }
          : {}),
      },
      extractAuditContext(req, user, matchedRoles)
    );
  });