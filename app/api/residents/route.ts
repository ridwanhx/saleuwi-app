import { NextResponse } from "next/server";
import { StatusKk, StatusWarga } from "@/app/generated/prisma/client";
import { createWarga } from "@/services/resident/create-warga";
import { retrieveWarga, retrieveWargaGroupedByKk } from "@/services/resident/retrieve-warga";
import { errorResponse } from "./_lib/errors";
import { oneOf, parseCreateProfile } from "./_lib/parse";
import { getScopeFilters, hasPermission, requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { extractAuditContext } from "@/lib/audit-context";

export async function GET(req: Request) {
  try {
    // RBAC Permission
    const { user, matchedRoles } = await requirePermission("residents:read");
    const scope = getScopeFilters(user, matchedRoles);
    const maskNik = !hasPermission(user, "residents:read_sensitive");

    const { searchParams } = new URL(req.url);

    const statusParam = searchParams.get("status");
    if (statusParam && !Object.values(StatusWarga).includes(statusParam as StatusWarga)) {
      return NextResponse.json(
        { status: false, message: "Nilai status warga tidak valid" },
        { status: 400 }
      );
    }

    const kkStatusParam = searchParams.get("kkStatus");
    if (kkStatusParam && !Object.values(StatusKk).includes(kkStatusParam as StatusKk)) {
      return NextResponse.json(
        { status: false, message: "Nilai status KK tidak valid" },
        { status: 400 }
      );
    }

    const queryParams = {
      rtId: searchParams.get("rtId") || undefined,
      kkId: searchParams.get("kkId") || undefined,
      status: (statusParam as StatusWarga) || undefined,
      kkStatus: (kkStatusParam as StatusKk) || undefined,
      search: searchParams.get("search") || undefined,
      page: Number(searchParams.get("page")) || undefined,
      pageSize: Number(searchParams.get("pageSize")) || undefined,
      maskNik,
      scope,
    };

    const grouped = searchParams.get("grouped") === "true";
    const result = grouped
      ? await retrieveWargaGroupedByKk(queryParams)
      : await retrieveWarga(queryParams);

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil data warga",
        data: result.data,
        meta: { total: result.total, page: result.page, pageSize: result.pageSize },
      },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(error, "GET /api/residents", "Terjadi kesalahan saat mengambil data warga");
  }
}

export async function POST(req: Request) {
  try {
    // RBAC PERMISSION
    await requirePermission("residents:create");

    const body = await req.json();
    const kkId = String(body.kkId ?? "").trim();

    const kk = kkId
      ? await prisma.kartuKeluarga.findUnique({
        where: { id: kkId },
        select: { rtId: true, rt: { select: { rwId: true } } },
      }) : null;
    
    if (!kk) {
      return NextResponse.json(
        { status: false, message: "Kartu Keluarga tidak ditemukan" },
        { status: 404 },
      );
    }

    const { user, matchedRoles } = await requirePermission("residents:create", {
      rtId: kk.rtId,
      rwId: kk.rt.rwId,
    });

    const created = await createWarga(
      {
        ...parseCreateProfile(body),
        kkId,
        nik: String(body.nik ?? ""),
        status: oneOf(StatusWarga, body.status, "INVALID_STATUS"),
        statusSejak: new Date(body.statusSejak),
        dicatatOleh: user.id,
      },
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Warga berhasil ditambahkan", data: created },
      { status: 201 }
    );
  } catch (error) {
    return errorResponse(error, "POST /api/residents", "Gagal menambahkan warga");
  }
}
