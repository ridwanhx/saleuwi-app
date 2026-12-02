import { NextResponse } from "next/server";
import { retrieveWargaById } from "@/services/resident/retrieve-warga-by-id";
import { updateWarga } from "@/services/resident/update-warga";
import { errorResponse } from "../_lib/errors";
import { parseProfile } from "../_lib/parse";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const warga = await retrieveWargaById(id);

    return NextResponse.json(
      { status: true, message: "Berhasil mengambil detail warga", data: warga },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(
      error,
      "GET /api/residents/[id]",
      "Terjadi kesalahan saat mengambil detail warga"
    );
  }
}

// Status & KK tidak bisa diubah di sini: gunakan POST /api/residents/[id]/status
export async function PATCH(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const updated = await updateWarga(id, {
      ...parseProfile(body),
      ...(body.nik !== undefined ? { nik: String(body.nik ?? "") } : {}),
    });

    return NextResponse.json(
      { status: true, message: "Data warga berhasil diperbarui", data: updated },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(
      error,
      "PATCH /api/residents/[id]",
      "Terjadi kesalahan saat memperbarui data warga"
    );
  }
}
