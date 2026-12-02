import { NextResponse } from "next/server";
import { StatusWarga } from "@/app/generated/prisma/client";
import { createWarga } from "@/services/resident/create-warga";
import { retrieveWarga } from "@/services/resident/retrieve-warga";
import { getActorId } from "./_lib/actor";
import { errorResponse } from "./_lib/errors";
import { oneOf, parseCreateProfile } from "./_lib/parse";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const statusParam = searchParams.get("status");
    if (statusParam && !Object.values(StatusWarga).includes(statusParam as StatusWarga)) {
      return NextResponse.json(
        { status: false, message: "Nilai status warga tidak valid" },
        { status: 400 }
      );
    }

    const result = await retrieveWarga({
      rtId: searchParams.get("rtId") || undefined,
      kkId: searchParams.get("kkId") || undefined,
      status: (statusParam as StatusWarga) || undefined,
      search: searchParams.get("search") || undefined,
      page: Number(searchParams.get("page")) || undefined,
      pageSize: Number(searchParams.get("pageSize")) || undefined,
    });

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
    const dicatatOleh = await getActorId();
    const body = await req.json();

    const created = await createWarga({
      ...parseCreateProfile(body),
      kkId: String(body.kkId ?? ""),
      nik: String(body.nik ?? ""),
      status: oneOf(StatusWarga, body.status, "INVALID_STATUS"),
      statusSejak: new Date(body.statusSejak),
      dicatatOleh,
    });

    return NextResponse.json(
      { status: true, message: "Warga berhasil ditambahkan", data: created },
      { status: 201 }
    );
  } catch (error) {
    return errorResponse(error, "POST /api/residents", "Gagal menambahkan warga");
  }
}
