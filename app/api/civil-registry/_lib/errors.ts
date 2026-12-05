import { NextResponse } from "next/server";

// kode error service -> [pesan, HTTP status]
const ERRORS: Record<string, [string, number]> = {
  KK_ID_REQUIRED: ["ID Kartu Keluarga wajib diisi", 400],
  RT_ID_REQUIRED: ["ID RT wajib diisi", 400],
  INVALID_RT_ID: ["Format ID RT tidak valid", 400],
  INVALID_NO_KK_FORMAT: ["Format No. KK tidak valid (harus 16 digit angka)", 400],
  INVALID_ALAMAT: ["Alamat wajib diisi (maks. 150 karakter, tanpa karakter terlarang)", 400],
  INVALID_NOMOR_RUMAH: ["Nomor rumah wajib diisi (maks. 20 karakter, tanpa karakter terlarang)", 400],
  INVALID_BLOK: ["Format blok tidak valid (maks. 20 karakter)", 400],
  INVALID_KODE_POS: ["Format kode pos tidak valid (maks. 10 karakter)", 400],
  INVALID_TANGGAL_TERDAFTAR: ["Format tanggal terdaftar tidak valid", 400],
  INVALID_TANGGAL_DIKELUARKAN: ["Format tanggal dikeluarkan tidak valid", 400],
  INVALID_TANGGAL: ["Format tanggal tidak valid", 400],
  ALASAN_REQUIRED: ["Alasan penonaktifan wajib diisi (maks. 500 karakter)", 400],
  KK_NOT_FOUND: ["Data Kartu Keluarga tidak ditemukan", 404],
  RT_NOT_FOUND: ["Data RT tidak ditemukan", 404],
  NO_KK_ALREADY_EXISTS: ["No. KK sudah terdaftar", 409],
  KK_NOT_ACTIVE: ["Kartu Keluarga tidak aktif, aktifkan kembali sebelum mengubah data", 409],
  KK_ALREADY_INACTIVE: ["Kartu Keluarga sudah dinonaktifkan sebelumnya", 409],
  KK_ALREADY_ACTIVE: ["Kartu Keluarga sudah aktif", 409],
  KK_HAS_ACTIVE_MEMBERS: [
    "Kartu Keluarga masih memiliki anggota aktif (Tetap/Kontrak). Ubah status anggota terlebih dahulu",
    409,
  ],
  UNAUTHENTICATED: ["Sesi tidak valid, silakan login kembali", 401],
  FORBIDDEN: ["Anda tidak memiliki izin untuk aksi ini", 403],
};

export function errorResponse(error: unknown, label: string, fallback: string) {
  if (error instanceof SyntaxError) {
    return NextResponse.json(
      { status: false, message: "Body request bukan JSON yang valid" },
      { status: 400 }
    );
  }

  const known = error instanceof Error ? ERRORS[error.message] : undefined;
  if (known) {
    return NextResponse.json({ status: false, message: known[0] }, { status: known[1] });
  }

  console.error(`Error ${label}:`, error);
  return NextResponse.json({ status: false, message: fallback }, { status: 500 });
}