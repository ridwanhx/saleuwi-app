import { NextResponse } from "next/server";

const ERROR_MAP: Record<string, { status: number; message: string }> = {
  UNAUTHENTICATED: { status: 401, message: "Sesi tidak valid, silakan login kembali" },
  FORBIDDEN: { status: 403, message: "Anda tidak memiliki izin untuk aksi ini" },
  RT_ID_REQUIRED: { status: 400, message: "ID RT wajib diisi" },
  DUES_TYPE_ID_REQUIRED: { status: 400, message: "ID jenis iuran wajib diisi" },
  TARIF_ID_REQUIRED: { status: 400, message: "ID tarif wajib diisi" },
  INVALID_DUES_CODE: { status: 400, message: "Format kode iuran tidak valid" },
  INVALID_DUES_NAME: { status: 400, message: "Nama iuran tidak valid" },
  INVALID_TARIF_CATEGORY: { status: 400, message: "Kategori tarif tidak valid" },
  INVALID_NOMINAL: { status: 400, message: "Nominal tarif harus bilangan bulat >= 0" },
  INVALID_TANGGAL_MULAI: { status: 400, message: "Tanggal mulai tidak valid" },
  INVALID_TANGGAL_SAMPAI: { status: 400, message: "Tanggal berakhir tidak valid" },
  INVALID_TARIF_DATE_RANGE: { status: 400, message: "Tanggal berakhir harus >= tanggal mulai" },
  RT_NOT_FOUND: { status: 404, message: "Data RT tidak ditemukan" },
  DUES_TYPE_NOT_FOUND: { status: 404, message: "Jenis iuran tidak ditemukan" },
  TARIF_NOT_FOUND: { status: 404, message: "Tarif iuran tidak ditemukan" },
  DUES_CODE_ALREADY_EXISTS: { status: 409, message: "Kode iuran sudah digunakan pada RT ini" },
  DUES_TYPE_HAS_ACTIVE_SUBSCRIPTIONS: {
    status: 409,
    message: "Jenis iuran masih memiliki langganan aktif",
  },
  KK_ID_REQUIRED: { status: 400, message: "ID Kartu Keluarga wajib diisi" },
  SUBSCRIPTION_ID_REQUIRED: { status: 400, message: "ID langganan wajib diisi" },
  INVALID_PERIODE: { status: 400, message: "Format periode harus YYYY-MM" },
  INVALID_JATUH_TEMPO: { status: 400, message: "Tanggal jatuh tempo tidak valid" },
  INVALID_TANGGAL_BERHENTI: { status: 400, message: "Tanggal berhenti tidak valid" },
  KK_NOT_FOUND: { status: 404, message: "Kartu Keluarga tidak ditemukan" },
  SUBSCRIPTION_NOT_FOUND: { status: 404, message: "Langganan iuran tidak ditemukan" },
  KK_NOT_ACTIVE: { status: 409, message: "Kartu Keluarga berstatus tidak aktif" },
  DUES_TYPE_INACTIVE: { status: 409, message: "Jenis iuran sedang tidak aktif" },
  RT_MISMATCH: { status: 409, message: "RT Kartu Keluarga dan jenis iuran tidak cocok" },
  SUBSCRIPTION_ALREADY_ACTIVE: {
    status: 409,
    message: "KK sudah memiliki langganan aktif untuk jenis iuran ini",
  },
  SUBSCRIPTION_ALREADY_STOPPED: {
    status: 409,
    message: "Langganan iuran sudah dihentikan",
  },
};

export function financeErrorResponse(
  error: unknown,
  context: string,
  fallbackMessage: string
) {
  if (error instanceof Error && ERROR_MAP[error.message]) {
    const mapped = ERROR_MAP[error.message];
    return NextResponse.json(
      { status: false, message: mapped.message },
      { status: mapped.status }
    );
  }

  console.error(`[${context}]`, error);
  return NextResponse.json(
    { status: false, message: fallbackMessage },
    { status: 500 }
  );
}