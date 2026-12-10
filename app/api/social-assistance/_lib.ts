import { NextResponse } from "next/server";
import type { TargetScope } from "@/lib/authorize";
import prisma from "@/lib/prisma";

export type RouteContext = {
  params: Promise<{ id: string }>;
};

const ERROR_MAP: Record<string, { status: number; message: string }> = {
  UNAUTHENTICATED: { status: 401, message: "Silakan login terlebih dahulu" },
  FORBIDDEN: { status: 403, message: "Anda tidak memiliki izin untuk aksi ini" },

  INVALID_PROGRAM_ID: { status: 400, message: "ID program bansos tidak valid" },
  INVALID_PROGRAM_NAME: { status: 400, message: "Nama program bansos tidak valid" },
  INVALID_PROVIDER: { status: 400, message: "Nama penyelenggara tidak valid" },
  INVALID_DESCRIPTION: { status: 400, message: "Deskripsi program tidak valid" },
  PROGRAM_NOT_FOUND: { status: 404, message: "Program bansos tidak ditemukan" },
  PROGRAM_NOT_ACTIVE: { status: 400, message: "Program bansos sudah tidak aktif" },
  PROGRAM_NAME_ALREADY_EXISTS: { status: 409, message: "Nama program bansos sudah terdaftar" },

  INVALID_RECIPIENT_ID: { status: 400, message: "ID penerima bansos tidak valid" },
  INVALID_KK_ID: { status: 400, message: "ID Kartu Keluarga tidak valid" },
  INVALID_PERIOD_START: { status: 400, message: "Tanggal mulai periode tidak valid" },
  INVALID_PERIOD_END: { status: 400, message: "Tanggal selesai periode tidak valid" },
  INVALID_PERIOD_RANGE: { status: 400, message: "Tanggal selesai tidak boleh lebih awal dari tanggal mulai" },
  INVALID_REFERENCE_NO: { status: 400, message: "Nomor referensi tidak valid" },
  INVALID_NOTES: { status: 400, message: "Catatan tidak valid" },
  INVALID_ATTACHMENT_ID: { status: 400, message: "ID berkas lampiran tidak valid" },
  INVALID_STATUS: { status: 400, message: "Status bansos tidak valid" },

  KK_NOT_FOUND: { status: 404, message: "Kartu Keluarga tidak ditemukan" },
  KK_NOT_ACTIVE: { status: 400, message: "Kartu Keluarga berstatus nonaktif" },
  ATTACHMENT_NOT_FOUND: { status: 404, message: "Berkas lampiran tidak ditemukan" },
  RECIPIENT_NOT_FOUND: { status: 404, message: "Data penerima bansos tidak ditemukan" },
  RECIPIENT_ALREADY_EXISTS: {
    status: 409,
    message: "KK ini sudah terdaftar pada program dan periode mulai yang sama",
  },
};

export async function respond<T>(
  label: string,
  successMessage: string,
  fn: () => Promise<T>,
  status = 200
) {
  try {
    const data = await fn();
    return NextResponse.json({ status: true, message: successMessage, data }, { status });
  } catch (error) {
    if (error instanceof Error && ERROR_MAP[error.message]) {
      const mapped = ERROR_MAP[error.message];
      return NextResponse.json({ status: false, message: mapped.message }, { status: mapped.status });
    }
    console.error(`Error ${label}:`, error);
    return NextResponse.json(
      { status: false, message: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}

export async function getRecipientScope(recipientId: string): Promise<TargetScope> {
  const row = await prisma.penerimaBansos.findUnique({
    where: { id: recipientId.trim() },
    select: {
      kkId: true,
      kartuKeluarga: {
        select: { rtId: true, rt: { select: { rwId: true } } },
      },
    },
  });
  if (!row) throw new Error("RECIPIENT_NOT_FOUND");

  return {
    kkId: row.kkId,
    rtId: row.kartuKeluarga.rtId,
    rwId: row.kartuKeluarga.rt.rwId,
  };
}