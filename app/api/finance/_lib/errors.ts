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

  BERKAS_ID_REQUIRED: { status: 400, message: "ID berkas wajib diisi" },
  USER_ID_REQUIRED: { status: 400, message: "ID pengguna wajib diisi" },
  TAGIHAN_ID_REQUIRED: { status: 400, message: "ID tagihan wajib diisi" },
  TAGIHAN_IDS_REQUIRED: { status: 400, message: "Minimal pilih satu tagihan" },
  PAYMENT_ID_REQUIRED: { status: 400, message: "ID pembayaran wajib diisi" },
  CATEGORY_ID_REQUIRED: { status: 400, message: "ID kategori wajib diisi" },
  TRANSACTION_ID_REQUIRED: { status: 400, message: "ID transaksi wajib diisi" },
  INVALID_TANGGAL_TRANSFER: { status: 400, message: "Tanggal transfer tidak valid" },
  INVALID_TANGGAL: { status: 400, message: "Tanggal transaksi tidak valid" },
  INVALID_START_DATE: { status: 400, message: "Tanggal mulai tidak valid" },
  INVALID_END_DATE: { status: 400, message: "Tanggal akhir tidak valid" },
  INVALID_DATE_RANGE: { status: 400, message: "Tanggal akhir harus >= tanggal mulai" },
  INVALID_BANK_NAME: { status: 400, message: "Nama bank tidak valid" },
  INVALID_SENDER_NAME: { status: 400, message: "Nama pengirim tidak valid" },
  INVALID_DESKRIPSI: { status: 400, message: "Deskripsi transaksi tidak valid" },
  INVALID_PIHAK_TERKAIT: { status: 400, message: "Pihak terkait tidak valid" },
  ALASAN_REQUIRED: { status: 400, message: "Alasan wajib diisi" },
  REJECTION_REASON_REQUIRED: { status: 400, message: "Alasan penolakan wajib diisi" },
  BERKAS_NOT_FOUND: { status: 404, message: "Berkas tidak ditemukan" },
  PAYMENT_NOT_FOUND: { status: 404, message: "Data pembayaran tidak ditemukan" },
  CATEGORY_NOT_FOUND: { status: 404, message: "Kategori transaksi tidak ditemukan" },
  TRANSACTION_NOT_FOUND: { status: 404, message: "Transaksi kas tidak ditemukan" },
  DEFAULT_CATEGORY_NOT_FOUND: {
    status: 500,
    message: "Kategori default sistem belum tersedia",
  },
  TAGIHAN_NOT_ELIGIBLE: {
    status: 409,
    message: "Sebagian tagihan tidak valid atau bukan berstatus BELUM_BAYAR",
  },
  TAGIHAN_CONFLICT: {
    status: 409,
    message: "Status tagihan berubah saat diproses, silakan muat ulang",
  },
  PAYMENT_ALREADY_PROCESSED: {
    status: 409,
    message: "Pembayaran ini sudah diverifikasi sebelumnya",
  },
  TRANSACTION_ALREADY_REVERSED: {
    status: 409,
    message: "Transaksi ini sudah pernah dikoreksi sebelumnya",
  },

  REPORT_ID_REQUIRED: { status: 400, message: "ID laporan wajib diisi" },
  REPORT_NOT_FOUND: { status: 404, message: "Laporan bulanan tidak ditemukan" },
  REPORT_ALREADY_FINALIZED: {
    status: 409,
    message: "Laporan sudah dikunci (FINAL/DIPUBLIKASIKAN) dan tidak dapat diubah",
  },
  REPORT_ALREADY_PUBLISHED: {
    status: 409,
    message: "Laporan sudah dipublikasikan",
  },

  MIDTRANS_STATUS_FORBIDDEN: {
  status: 502,
  message:
    "Akses cek status Midtrans ditolak. Periksa izin Server Key / Core API di Dashboard Midtrans atau kirim ulang notifikasi.",
  },
  NOT_MIDTRANS_PAYMENT: {
    status: 400,
    message: "Sinkronisasi status hanya tersedia untuk pembayaran Midtrans (QRIS).",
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