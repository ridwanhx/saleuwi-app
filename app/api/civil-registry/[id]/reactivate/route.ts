import { NextResponse } from "next/server";
import { reactivateKartuKeluarga } from "@/services/civil-registry/reactive-civil-registry";
import { errorResponse } from "../../_lib/errors";
import { requirePermission } from "@/lib/authorize";
import { getKkScope } from "@/services/civil-registry/_lib";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_req: Request, context: RouteContext) {
  try {
    await requirePermission("kk:update");
    const { id } = await context.params;
    const target = await getKkScope(id);
    await requirePermission("kk:update", target);

    const kk = await reactivateKartuKeluarga(target.kkId);

    return NextResponse.json(
      { status: true, message: "Kartu Keluarga berhasil diaktifkan kembali", data: kk },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(
      error,
      "POST /api/civil-registry/[id]/reactivate",
      "Terjadi kesalahan saat mengaktifkan kembali Kartu Keluarga"
    );
  }
}
