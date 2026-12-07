import { NextResponse } from "next/server";
import { deactivateKartuKeluarga } from "@/services/civil-registry/deactive-civil-registry";
import { retrieveKartuKeluargaById } from "@/services/civil-registry/retrieve-civil-registry-by-id";
import { updateKartuKeluarga } from "@/services/civil-registry/update-civil-registry";
import { errorResponse } from "../_lib/errors";
import { hasPermission, requirePermission } from "@/lib/authorize";
import { getKkScope } from "@/services/civil-registry/_lib";
import prisma from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { user } = await requirePermission("kk:read");
    const { id } = await context.params;
    const target = await getKkScope(id);

    await requirePermission("kk:read", target);

    const kk = await retrieveKartuKeluargaById(target.kkId, {
      maskNoKk: !hasPermission(user, "residents:read_sensitive"),
    });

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
    await requirePermission("kk:update");
    const { id } = await context.params;
    const target = await getKkScope(id);
    await requirePermission("kk:update", target);

    const body = await req.json();

    // Jika rtId dipindahkan ke RT lain, cek apakah RT tujuan juga masuk scope Sekretaris
    if (body.rtId !== undefined) {
      const nextRtId = String(body.rtId ?? "").trim();
      if (!nextRtId) throw new Error("RT_ID_REQUIRED");
      const nextRt = await prisma.rt.findUnique({
        where: { id: nextRtId },
        select: { id: true, rwId: true },
      });
      if (!nextRt) throw new Error("RT_NOT_FOUND");
      await requirePermission("kk:update", { rtId: nextRt.id, rwId: nextRt.rwId });
    }

    const updated = await updateKartuKeluarga(target.kkId, {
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
        ? {
            tanggalTerdaftar: body.tanggalTerdaftar
              ? new Date(body.tanggalTerdaftar)
              : new Date("invalid"),
          }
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


export async function DELETE(req: Request, context: RouteContext) {
  try {
    await requirePermission("kk:delete");
    const { id } = await context.params;
    const target = await getKkScope(id);
    await requirePermission("kk:delete", target)
    const body = await req.json().catch(() => ({}));

    const deactivated = await deactivateKartuKeluarga(target.kkId, {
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
