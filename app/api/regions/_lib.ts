import { NextResponse } from "next/server";

export type RouteContext = { params: Promise<{ id: string }> };

export const RW_FIELDS = [
  "kode",
  "nama",
  "kelurahan",
  "kecamatan",
  "kotaKabupaten",
  "provinsi",
] as const;

// kode error service -> [HTTP status, pesan]
const ERRORS: Record<string, [number, string]> = {
  RW_ID_REQUIRED: [400, "ID RW wajib diisi"],
  RT_ID_REQUIRED: [400, "ID RT wajib diisi"],
  INVALID_RW_ID: [400, "Format filter rwId tidak valid"],
  INVALID_RW_CODE_FORMAT: [
    400,
    "Format kode RW tidak valid (gunakan 2–20 karakter huruf kapital, angka, '_' atau '-')",
  ],
  INVALID_RW_NAME: [400, "Nama RW wajib diisi dan tidak valid"],
  INVALID_KELURAHAN: [400, "Kelurahan/Desa wajib diisi dan tidak valid"],
  INVALID_KECAMATAN: [400, "Kecamatan wajib diisi dan tidak valid"],
  INVALID_KOTA_KABUPATEN: [400, "Kota/Kabupaten wajib diisi dan tidak valid"],
  INVALID_PROVINSI: [400, "Provinsi wajib diisi dan tidak valid"],
  INVALID_SETTING_KEY: [
    400,
    "Kunci pengaturan tidak valid (gunakan huruf kecil, angka, '.', '_', atau '-')",
  ],
  SETTING_VALUE_REQUIRED: [400, "Field nilai pengaturan wajib diisi"],
  INVALID_RT_NUMBER: [400, "Nomor RT harus berupa bilangan bulat antara 1 sampai 999"],
  INVALID_RT_NAME: [400, "Nama RT tidak valid"],
  RW_NOT_FOUND: [404, "Data RW tidak ditemukan"],
  RT_NOT_FOUND: [404, "Data RT tidak ditemukan"],
  RW_CODE_ALREADY_EXISTS: [409, "Kode RW sudah terdaftar"],
  RT_NUMBER_ALREADY_EXISTS_IN_RW: [409, "Nomor RT sudah terdaftar pada RW ini"],
  RW_HAS_RT: [409, "RW tidak dapat dihapus karena masih memiliki data RT terdaftar"],
  RW_HAS_ROLE_ASSIGNMENTS: [409, "RW tidak dapat dihapus karena masih terhubung dengan penugasan role"],
  RT_HAS_KK: [409, "RT tidak dapat dihapus karena masih memiliki data Kartu Keluarga terdaftar"],
  RT_HAS_ROLE_ASSIGNMENTS: [409, "RT tidak dapat dihapus karena masih terhubung dengan penugasan role"],
  UNAUTHENTICATED: [401, "Sesi tidak valid, silakan login kembali"],
  FORBIDDEN: [403, "Anda tidak memiliki izin untuk aksi ini"],
};

export async function respond<T>(
  route: string,
  message: string,
  run: () => Promise<T>,
  status = 200
) {
  try {
    const data = await run();
    return NextResponse.json({ status: true, message, data }, { status });
  } catch (error) {
    const known = error instanceof Error ? ERRORS[error.message] : undefined;
    if (known) {
      return NextResponse.json({ status: false, message: known[1] }, { status: known[0] });
    }
    console.error(`Error ${route}:`, error);
    return NextResponse.json(
      { status: false, message: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}

// Ambil field string dari body. Tanpa `fill`, field yang tidak dikirim dilewati (PATCH);
// dengan `fill`, diisi nilai itu supaya service yang menolaknya (POST).
export function strings<K extends string>(
  body: Record<string, unknown>,
  keys: readonly K[],
  fill?: string
) {
  const out = {} as Record<K, string>;
  for (const k of keys) {
    if (body[k] !== undefined) out[k] = String(body[k]);
    else if (fill !== undefined) out[k] = fill;
  }
  return out;
}

export function parseNomor(raw: unknown): number {
  if (typeof raw === "number") return raw;
  return typeof raw === "string" && raw.trim() ? Number(raw) : NaN;
}
