export const DUES_TYPE_STATUSES = ["AKTIF", "NONAKTIF"] as const;

export const STATUS_FILTER_OPTIONS = [
  { id: "ALL", label: "Semua status" },
  { id: "AKTIF", label: "Aktif" },
  { id: "NONAKTIF", label: "Nonaktif" },
] as const;

export const DUES_TYPE_PAGE_SIZE = 10;

// ponytail: filter & pagination client-side seperti halaman user; batas maks pageSize API = 100.
// Bila jenis iuran dalam satu scope bisa melebihi 100, pindahkan filter/pagination ke query API.
export const DUES_TYPE_FETCH_LIMIT = 100;

export const DUES_TYPE_ROUTES = {
  list: "/pages/modules/finance/dues-types",
  detail: (id: string) => `/pages/modules/finance/dues-types/detail/${id}`,
} as const;

export const TARIFF_STATUS_META = {
  BERLAKU: { label: "Berlaku", variant: "success" },
  AKAN_DATANG: { label: "Akan datang", variant: "info" },
  BERAKHIR: { label: "Berakhir", variant: "warning" },
} as const;

export const SELECT_CLASS =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";
