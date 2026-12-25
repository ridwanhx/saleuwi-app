export const BILL_STATUSES = [
  "BELUM_BAYAR",
  "MENUNGGU_VERIFIKASI",
  "LUNAS",
  "DIBATALKAN",
  "DIHENTIKAN",
] as const;

export const BILL_STATUS_LABEL: Record<(typeof BILL_STATUSES)[number], string> = {
  BELUM_BAYAR: "Belum Bayar",
  MENUNGGU_VERIFIKASI: "Menunggu Verifikasi",
  LUNAS: "Lunas",
  DIBATALKAN: "Dibatalkan",
  DIHENTIKAN: "Dihentikan",
};

export const BILL_STATUS_FILTER_OPTIONS = [
  { id: "ALL", label: "Semua status" },
  { id: "BELUM_BAYAR", label: "Belum bayar" },
  { id: "MENUNGGU_VERIFIKASI", label: "Menunggu verifikasi" },
  { id: "LUNAS", label: "Lunas" },
  { id: "DIBATALKAN", label: "Dibatalkan" },
  { id: "DIHENTIKAN", label: "Dihentikan" },
] as const;

export const BILL_PAGE_SIZE = 10;
