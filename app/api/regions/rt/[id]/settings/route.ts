import type { Prisma } from "@/app/generated/prisma/client";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { upsertRtSetting } from "@/services/region/rt/upsert-rt-setting";
import { respond, type RouteContext } from "../../../_lib";

export const PUT = (req: Request, { params }: RouteContext) =>
  respond("PUT /api/regions/rt/[id]/settings", "Pengaturan RT berhasil disimpan", async () => {
    await requirePermission("regions:manage");

    const rtId = (await params).id.trim();
    if (!rtId) throw new Error("RT_ID_REQUIRED");

    const existing = await prisma.rt.findUnique({
      where: { id: rtId },
      select: { id: true, rwId: true },
    });
    if (!existing) throw new Error("RT_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("regions:manage", {
      rtId: existing.id,
      rwId: existing.rwId,
    });

    const body = await req.json();
    if (body.nilai === undefined) throw new Error("SETTING_VALUE_REQUIRED");

    return upsertRtSetting(
      {
        rtId,
        kunci: String(body.kunci ?? ""),
        nilai: body.nilai as Prisma.InputJsonValue,
      },
      extractAuditContext(req, user, matchedRoles)
    );
  });