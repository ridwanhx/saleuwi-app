import { NextResponse } from "next/server";
import { StatusKk } from "@/app/generated/prisma/client";
import { createKartuKeluarga } from "@/services/civil-registry/create-civil-registry";
import { retrieveKartuKeluarga } from "@/services/civil-registry/retrieve-civil-registry";
import { errorResponse } from "./_lib/errors";
import { getScopeFilters, hasPermission, requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { extractAuditContext } from "@/lib/audit-context";

export async function GET(req: Request) {
  try {
    const { user, matchedRoles } = await requirePermission("kk:read");
    const scope = getScopeFilters(user, matchedRoles);
    const maskNoKk = !hasPermission(user, "residents:read_sensitive");

    const { searchParams } = new URL(req.url);

    const statusParam = searchParams.get("status");
    if (statusParam && !Object.values(StatusKk).includes(statusParam as StatusKk)) {
      return NextResponse.json(
        { status: false, message: "Nilai status Kartu Keluarga tidak valid" },
        { status: 400 }
      );
    }

    const result = await retrieveKartuKeluarga({
      rtId: searchParams.get("rtId") || undefined,
      status: (statusParam as StatusKk) || undefined,
      search: searchParams.get("search") || undefined,
      page: Number(searchParams.get("page")) || undefined,
      pageSize: Number(searchParams.get("pageSize")) || undefined,
      maskNoKk,
      scope,
    });

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil data Kartu Keluarga",
        data: result.data,
        meta: { total: result.total, page: result.page, pageSize: result.pageSize },
      },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(error, "GET /api/civil-registry", "Gagal mengambil data Kartu Keluarga");
  }
}

export async function POST(req: Request) {
  try {
    await requirePermission("kk:create");

    const body = await req.json();

    const rtId = String(body.rtId ?? "").trim();
    if (!rtId) throw new Error("RT_ID_REQUIRED");

    const rt = await prisma.rt.findUnique({
      where: { id: rtId },
      select: { id: true, rwId: true },
    });
    if (!rt) throw new Error("RT_NOT_FOUND");

    const { user: actor, matchedRoles } = await requirePermission("kk:create", {
      rtId: rt.id,
      rwId: rt.rwId,
    });

    const created = await createKartuKeluarga(
      {
        ...body,
        rtId,
        tanggalTerdaftar: new Date(body.tanggalTerdaftar),
        tanggalDikeluarkan: body.tanggalDikeluarkan
          ? new Date(body.tanggalDikeluarkan)
          : null,
      },
      extractAuditContext(req, actor, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Kartu Keluarga berhasil ditambahkan", data: created },
      { status: 201 }
    );
  } catch (error) {
    return errorResponse(error, "POST /api/civil-registry", "Gagal menambahkan Kartu Keluarga");
  }
}
