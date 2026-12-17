export const BILL_STATUSES = [
  "BELUM_BAYAR",
  "MENUNGGU_VERIFIKASI",
  "LUNAS",
  "DIBATALKAN",
  "DIHENTIKAN",
] as const;

export const SUBSCRIPTION_STATUSES = ["AKTIF", "BERHENTI"] as const;

export const STOP_REASONS = ["MANUAL", "WARGA_PINDAH", "WARGA_MENINGGAL", "KK_NONAKTIF"] as const;

export const BILL_STATUS_LABEL: Record<(typeof BILL_STATUSES)[number], string> = {
  BELUM_BAYAR: "Belum Bayar",
  MENUNGGU_VERIFIKASI: "Menunggu Verifikasi",
  LUNAS: "Lunas",
  DIBATALKAN: "Dibatalkan",
  DIHENTIKAN: "Dihentikan",
};

export const SUBSCRIPTION_STATUS_LABEL: Record<(typeof SUBSCRIPTION_STATUSES)[number], string> = {
  AKTIF: "Aktif",
  BERHENTI: "Berhenti",
};

export const STOP_REASON_LABEL: Record<(typeof STOP_REASONS)[number], string> = {
  MANUAL: "Dihentikan manual",
  WARGA_PINDAH: "Warga pindah",
  WARGA_MENINGGAL: "Warga meninggal",
  KK_NONAKTIF: "KK nonaktif",
};

export const BILL_STATUS_FILTER_OPTIONS = [
  { id: "ALL", label: "Semua status" },
  { id: "BELUM_BAYAR", label: "Belum bayar" },
  { id: "MENUNGGU_VERIFIKASI", label: "Menunggu verifikasi" },
  { id: "LUNAS", label: "Lunas" },
  { id: "DIBATALKAN", label: "Dibatalkan" },
  { id: "DIHENTIKAN", label: "Dihentikan" },
] as const;

export const SUBSCRIPTION_STATUS_FILTER_OPTIONS = [
  { id: "ALL", label: "Semua status" },
  { id: "AKTIF", label: "Aktif" },
  { id: "BERHENTI", label: "Berhenti" },
] as const;

export const BILL_TABS = [
  { id: "bills", label: "Tagihan" },
  { id: "subscriptions", label: "Langganan" },
] as const;

export const BILL_PAGE_SIZE = 10;
