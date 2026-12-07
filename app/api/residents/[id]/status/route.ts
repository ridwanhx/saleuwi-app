import { NextResponse } from "next/server";
import { StatusWarga } from "@/app/generated/prisma/client";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { changeStatusWarga } from "@/services/resident/change-status-warga";
import { errorResponse } from "../../_lib/errors";
import { oneOf } from "../../_lib/parse";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(req: Request, context: RouteContext) {
  try {
    // Pastikan user login dan punya permission dasar sebelum menyentuh DB
    await requirePermission("residents:status");

    const { id } = await context.params;
    const wargaId = id.trim();
    if (!wargaId) throw new Error("WARGA_ID_REQUIRED");

    // Ambil scope wilayah warga target untuk validasi RBAC per RT/RW
    const target = await prisma.warga.findUnique({
      where: { id: wargaId },
      select: {
        kartuKeluarga: {
          select: {
            rtId: true,
            rt: { select: { rwId: true } },
          },
        },
      },
    });
    if (!target) throw new Error("WARGA_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("residents:status", {
      rwId: target.kartuKeluarga.rt.rwId,
      rtId: target.kartuKeluarga.rtId,
    });

    const auditContext = extractAuditContext(req, user, matchedRoles);
    const body = await req.json();

    const changed = await changeStatusWarga(
      wargaId,
      {
        status: oneOf(StatusWarga, body.status, "INVALID_STATUS"),
        tanggalEfektif: new Date(body.tanggalEfektif),
        keterangan: body.keterangan == null ? null : String(body.keterangan),
        alamatTujuan: body.alamatTujuan == null ? null : String(body.alamatTujuan),
        berkasId: body.berkasId == null ? null : String(body.berkasId),
        ...(body.kepalaBaruId ? { kepalaBaruId: String(body.kepalaBaruId) } : {}),
        dicatatOleh: user.id,
      },
      auditContext
    );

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