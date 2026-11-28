import { NextResponse } from "next/server";
import { deactivateKartuKeluarga } from "@/services/civil-registry/deactive-civil-registry";
import { retrieveKartuKeluargaById } from "@/services/civil-registry/retrieve-civil-registry-by-id";
import { updateKartuKeluarga } from "@/services/civil-registry/update-civil-registry";
import { errorResponse } from "../_lib/errors";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const kk = await retrieveKartuKeluargaById(id);

    return NextResponse.json(
      { status: true, message: "Berhasil mengambil detail Kartu Keluarga", data: kk },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(
      error,
      "GET /api/kartu-keluarga/[id]",
      "Terjadi kesalahan saat mengambil detail Kartu Keluarga"
    );
  }
}

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const updated = await updateKartuKeluarga(id, {
      ...(body.rtId !== undefined ? { rtId: String(body.rtId ?? "") } : {}),
      ...(body.noKk !== undefined ? { noKk: String(body.noKk ?? "") } : {}),
      ...(body.alamatJalan !== undefined ? { alamatJalan: String(body.alamatJalan ?? "") } : {}),
      ...(body.nomorRumah !== undefined ? { nomorRumah: String(body.nomorRumah ?? "") } : {}),
      ...(body.blok !== undefined ? { blok: body.blok == null ? null : String(body.blok) } : {}),
      ...(body.kodePos !== undefined
        ? { kodePos: body.kodePos == null ? null : String(body.kodePos) }
        : {}),
      ...(body.tanggalDikeluarkan !== undefined
        ? {
            tanggalDikeluarkan: body.tanggalDikeluarkan
              ? new Date(body.tanggalDikeluarkan)
              : null,
          }
        : {}),
      ...(body.tanggalTerdaftar !== undefined
        ? { tanggalTerdaftar: new Date(body.tanggalTerdaftar) }
        : {}),
    });

    return NextResponse.json(
      { status: true, message: "Data Kartu Keluarga berhasil diperbarui", data: updated },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(
      error,
      "PATCH /api/kartu-keluarga/[id]",
      "Terjadi kesalahan saat memperbarui data Kartu Keluarga"
    );
  }
}

// DELETE = nonaktifkan KK (bukan hapus permanen). Body: { alasan, tanggal? }
export async function DELETE(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));

    const deactivated = await deactivateKartuKeluarga(id, {
      alasan: String(body.alasan ?? ""),
      ...(body.tanggal ? { tanggal: new Date(body.tanggal) } : {}),
    });

    return NextResponse.json(
      { status: true, message: "Kartu Keluarga berhasil dinonaktifkan", data: deactivated },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(
      error,
      "DELETE /api/kartu-keluarga/[id]",
      "Terjadi kesalahan saat menonaktifkan Kartu Keluarga"
    );
  }
}
