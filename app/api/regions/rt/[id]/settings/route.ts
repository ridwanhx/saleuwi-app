import type { Prisma } from "@/app/generated/prisma/client";
import { upsertRtSetting } from "@/services/region/rt/upsert-rt-setting";
import { respond, type RouteContext } from "../../../_lib";

export const PUT = (req: Request, { params }: RouteContext) =>
  respond("PUT /api/regions/rt/[id]/settings", "Pengaturan RT berhasil disimpan", async () => {
    const body = await req.json();
    if (body.nilai === undefined) throw new Error("SETTING_VALUE_REQUIRED");

    return upsertRtSetting({
      rtId: (await params).id,
      kunci: String(body.kunci ?? ""),
      nilai: body.nilai as Prisma.InputJsonValue,
    });
  });
