import { NextResponse } from "next/server";

// kode error service 
// format: [pesan, HTTP status] (dikemas dalam bentuk array)
const ERRORS: Record<string, [string, number]> = {
  UNAUTHENTICATED: ["Sesi tidak valid, silakan login kembali", 401],
  IDENTIFIER_REQUIRED: ["NIK, email, atau no. HP wajib diisi", 400],
  PASSWORD_REQUIRED: ["Password wajib diisi", 400],
  INVALID_CREDENTIALS: ["NIK/email/no. HP atau password salah", 401],
  TOO_MANY_ATTEMPTS: ["Terlalu banyak percobaan gagal, coba lagi dalam 15 menit", 429],
  ACCOUNT_INACTIVE: ["Akun tidak aktif, hubungi pengurus RT/RW", 403],
  ACCOUNT_LOCKED: ["Akun terkunci, hubungi pengurus RT/RW", 403],
  INVALID_NIK_FORMAT: ["Format NIK tidak valid (harus 16 digit angka)", 400],
  INVALID_TANGGAL_LAHIR: ["Format tanggal lahir tidak valid", 400],
  INVALID_PASSWORD: ["Password minimal 8 karakter dan maksimal 72 byte", 400],
  INVALID_EMAIL: ["Format email tidak valid", 400],
  INVALID_NO_HP: ["Format No. HP tidak valid (8-15 digit, boleh diawali +)", 400],
  WARGA_VERIFICATION_FAILED: [
    "NIK atau tanggal lahir tidak cocok dengan data warga aktif. Hubungi sekretaris RT bila data Anda belum terdaftar",
    400,
  ],
  USER_ALREADY_EXISTS: ["Akun sudah terdaftar. Silakan login", 409],
  NO_ACTIVE_ROLE: ["Akun belum memiliki peran aktif. Silakan hubungi pengurus RT/RW.", 403],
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

  // termasuk salah konfigurasi (AUTH_SECRET_INVALID, ROLE_WARGA_NOT_FOUND, ...): terlihat di log server
  console.error(`Error ${label}:`, error);
  return NextResponse.json({ status: false, message: fallback }, { status: 500 });
}
