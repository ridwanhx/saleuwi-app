export const ERROR_MAP: Record<string, { status: number; message: string }> = {
  UNAUTHENTICATED: { status: 401, message: "Silakan login terlebih dahulu" },
  FORBIDDEN: { status: 403, message: "Anda tidak memiliki izin untuk mengunggah berkas" },
  FILE_REQUIRED: { status: 400, message: "File wajib dipilih" },
  EMPTY_FILE: { status: 400, message: "File tidak boleh kosong" },
  FILE_TOO_LARGE: { status: 400, message: "Ukuran file maksimal 5 MB" },
  UNSUPPORTED_FILE_TYPE: {
    status: 400,
    message: "Format file tidak didukung (hanya PDF, JPG, PNG, atau WEBP)",
  },
};