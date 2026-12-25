export const SUBSCRIPTION_STATUSES = ["AKTIF", "BERHENTI"] as const;

export const STOP_REASONS = ["MANUAL", "WARGA_PINDAH", "WARGA_MENINGGAL", "KK_NONAKTIF"] as const;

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

export const SUBSCRIPTION_STATUS_FILTER_OPTIONS = [
  { id: "ALL", label: "Semua status" },
  { id: "AKTIF", label: "Aktif" },
  { id: "BERHENTI", label: "Berhenti" },
] as const;

export const SUBSCRIPTION_PAGE_SIZE = 10;
