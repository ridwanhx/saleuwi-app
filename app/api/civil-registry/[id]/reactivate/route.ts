import { NextResponse } from "next/server";
import { reactivateKartuKeluarga } from "@/services/civil-registry/reactive-civil-registry";
import { errorResponse } from "../../_lib/errors";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const kk = await reactivateKartuKeluarga(id);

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
