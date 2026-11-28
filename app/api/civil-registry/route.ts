import { NextResponse } from "next/server";
import { StatusKk } from "@/app/generated/prisma/client";
import { createKartuKeluarga } from "@/services/civil-registry/create-civil-registry";
import { retrieveKartuKeluarga } from "@/services/civil-registry/retrieve-civil-registry";
import { errorResponse } from "./_lib/errors";

export async function GET(req: Request) {
  try {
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
    return errorResponse(
      error,
      "GET /api/kartu-keluarga",
      "Terjadi kesalahan saat mengambil data Kartu Keluarga"
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const created = await createKartuKeluarga({
      rtId: String(body.rtId ?? ""),
      noKk: String(body.noKk ?? ""),
      alamatJalan: String(body.alamatJalan ?? ""),
      nomorRumah: String(body.nomorRumah ?? ""),
      blok: body.blok == null ? null : String(body.blok),
      kodePos: body.kodePos == null ? null : String(body.kodePos),
      tanggalDikeluarkan: body.tanggalDikeluarkan ? new Date(body.tanggalDikeluarkan) : null,
      tanggalTerdaftar: new Date(body.tanggalTerdaftar),
    });

    return NextResponse.json(
      { status: true, message: "Kartu Keluarga berhasil ditambahkan", data: created },
      { status: 201 }
    );
  } catch (error) {
    return errorResponse(error, "POST /api/kartu-keluarga", "Gagal membuat Kartu Keluarga");
  }
}
