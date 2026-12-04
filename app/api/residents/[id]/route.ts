import { NextResponse } from "next/server";
import { retrieveWargaById } from "@/services/resident/retrieve-warga-by-id";
import { updateWarga } from "@/services/resident/update-warga";
import { errorResponse } from "../_lib/errors";
import { parseProfile } from "../_lib/parse";
import { hasPermission, requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: Request, context: RouteContext) {
  try {
    // RBAC PERMISSION
    const { user } = await requirePermission("residents:read");
    const { id } = await context.params;

    const warga = await retrieveWargaById(id, {
      maskNik: !hasPermission(user, "residents:read_sensitive"),
    });

    await requirePermission("residents:read", {
      rwId: warga.kartuKeluarga.rt.rwId,
      rtId: warga.kartuKeluarga.rtId,
      kkId: warga.kkId,
      wargaId: warga.id,
    })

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


export async function PATCH(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    // ambil wilayah warga target sebelum update
    const target = await prisma.warga.findUnique({
      where: { id: id.trim() },
      select: {
        kkId: true,
        kartuKeluarga: { select: { rtId: true, rt: { select: { rwId: true } } } },
      },
    });

    if (!target) throw new Error("WARGA_NOT_FOUND");

    await requirePermission("residents:update", {
      rwId: target.kartuKeluarga.rt.rwId,
      rtId: target.kartuKeluarga.rtId,
    });
    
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
