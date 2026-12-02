import { NextResponse } from "next/server";
import { StatusWarga } from "@/app/generated/prisma/client";
import { changeStatusWarga } from "@/services/resident/change-status-warga"
import { getActorId } from "../../_lib/actor";
import { errorResponse } from "../../_lib/errors";
import { oneOf } from "../../_lib/parse";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// Pengganti DELETE (warga tidak dihapus, hanya diubah statusnya + riwayat).
// Body: { status, tanggalEfektif, keterangan?, alamatTujuan?, berkasId?, kepalaBaruId? }
export async function POST(req: Request, context: RouteContext) {
  try {
    const dicatatOleh = await getActorId();
    const { id } = await context.params;
    const body = await req.json();

    const changed = await changeStatusWarga(id, {
      status: oneOf(StatusWarga, body.status, "INVALID_STATUS"),
      tanggalEfektif: new Date(body.tanggalEfektif),
      keterangan: body.keterangan == null ? null : String(body.keterangan),
      alamatTujuan: body.alamatTujuan == null ? null : String(body.alamatTujuan),
      berkasId: body.berkasId == null ? null : String(body.berkasId),
      ...(body.kepalaBaruId ? { kepalaBaruId: String(body.kepalaBaruId) } : {}),
      dicatatOleh,
    });

    return NextResponse.json(
      { status: true, message: "Status warga berhasil diperbarui", data: changed },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(
      error,
      "POST /api/residents/[id]/status",
      "Terjadi kesalahan saat memperbarui status warga"
    );
  }
}
