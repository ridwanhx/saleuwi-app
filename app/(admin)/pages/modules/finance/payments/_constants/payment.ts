export const PAYMENT_STATUSES = [
  "PENDING",
  "BERHASIL",
  "GAGAL",
  "KEDALUWARSA",
  "DIBATALKAN",
] as const;

/** TUNAI tidak punya endpoint di API, jadi hanya dua metode ini yang bisa diajukan dari UI. */
export const PAYABLE_METHODS = [
  { id: "QRIS_MIDTRANS", label: "QRIS" },
  { id: "TRANSFER_MANUAL", label: "Transfer Manual (upload bukti)" },
] as const;

export const METHOD_LABEL: Record<string, string> = {
  QRIS_MIDTRANS: "QRIS",
  TRANSFER_MANUAL: "Transfer Manual",
  TUNAI: "Tunai",
};

export const STATUS_FILTER_OPTIONS = [
  { id: "ALL", label: "Semua status" },
  { id: "PENDING", label: "Menunggu" },
  { id: "BERHASIL", label: "Berhasil" },
  { id: "GAGAL", label: "Gagal" },
  { id: "KEDALUWARSA", label: "Kedaluwarsa" },
  { id: "DIBATALKAN", label: "Dibatalkan" },
] as const;

export const STATUS_BADGE: Record<
  (typeof PAYMENT_STATUSES)[number],
  { label: string; variant: "success" | "warning" | "info"; className?: string }
> = {
  PENDING: { label: "Menunggu", variant: "warning" },
  BERHASIL: { label: "Berhasil", variant: "success" },
  GAGAL: {
    label: "Gagal",
    variant: "info",
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
  KEDALUWARSA: { label: "Kedaluwarsa", variant: "info" },
  DIBATALKAN: { label: "Dibatalkan", variant: "info" },
};

export const PAYMENT_PAGE_SIZE = 10;

export const PAYMENT_ROUTES = {
  list: "/pages/finance/payments",
} as const;

/** Maksimal tagihan BELUM_BAYAR yang dimuat ke modal bayar (batas pageSize API). */
export const PAYABLE_BILLS_LIMIT = 100;

export const PROOF_ACCEPT = "image/jpeg,image/png,image/webp,application/pdf";
export const PROOF_MAX_BYTES = 5 * 1024 * 1024;

// ponytail: endpoint berkas belum ada di paket yang dikirim, sesuaikan bila route-nya berbeda.
export const BERKAS_API = "/api/berkas";

export const CONTROL_CLASS =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";
