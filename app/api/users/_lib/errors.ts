import { NextResponse } from "next/server";

const ERROR_STATUS_MAP: Record<string, { status: number; message: string }> = {
  UNAUTHENTICATED: { status: 401, message: "Sesi tidak valid, silakan login kembali" },
  FORBIDDEN: { status: 403, message: "Anda tidak memiliki izin untuk aksi ini" },

  USER_ID_REQUIRED: { status: 400, message: "ID user wajib diisi" },
  IDENTIFIER_REQUIRED: { status: 400, message: "Minimal salah satu dari NIK, email, atau nomor HP harus diisi" },
  INVALID_NIK_FORMAT: { status: 400, message: "Format NIK tidak valid (harus 16 digit angka)" },
  INVALID_EMAIL_FORMAT: { status: 400, message: "Format email tidak valid" },
  INVALID_PHONE_FORMAT: { status: 400, message: "Format nomor HP tidak valid" },
  INVALID_WARGA_ID: { status: 400, message: "Format ID warga tidak valid" },
  CANNOT_DELETE_SELF: { status: 400, message: "Anda tidak dapat menghapus akun sendiri" },

  USER_NOT_FOUND: { status: 404, message: "User tidak ditemukan" },
  WARGA_NOT_FOUND: { status: 404, message: "Data warga tidak ditemukan" },

  USER_ALREADY_DELETED: { status: 409, message: "User sudah dihapus sebelumnya" },
  NIK_ALREADY_EXISTS: { status: 409, message: "NIK sudah terdaftar pada user lain" },
  EMAIL_ALREADY_EXISTS: { status: 409, message: "Email sudah terdaftar pada user lain" },
  PHONE_ALREADY_EXISTS: { status: 409, message: "Nomor HP sudah terdaftar pada user lain" },
  WARGA_ALREADY_HAS_ACCOUNT: { status: 409, message: "Warga ini sudah memiliki akun user" },
  CANNOT_DEACTIVATE_LAST_SUPERADMIN: {
    status: 409,
    message: "Tidak dapat menonaktifkan atau menghapus akun Superadmin aktif terakhir",
  },
};

export function userErrorResponse(error: unknown, context: string, fallbackMessage: string) {
  if (error instanceof Error) {
    const mapped = ERROR_STATUS_MAP[error.message];
    if (mapped) {
      return NextResponse.json({ status: false, message: mapped.message }, { status: mapped.status });
    }
  }
  console.error(`[${context}]`, error);
  return NextResponse.json({ status: false, message: fallbackMessage }, { status: 500 });
}