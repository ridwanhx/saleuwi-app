export const KK_STATUSES = ["AKTIF", "NONAKTIF"] as const;

export const STATUS_FILTER_OPTIONS = [
  { id: "ALL", label: "Semua status" },
  { id: "AKTIF", label: "Aktif" },
  { id: "NONAKTIF", label: "Nonaktif" },
] as const;

export const KK_PAGE_SIZE = 10;
export const SEARCH_DEBOUNCE_MS = 400;

export const KK_ROUTES = {
  list: "/pages/modules/population/civil-registry",
  detail: (id: string) => `/pages/modules/population/civil-registry/detail/${id}`,
} as const;

export const STATUS_SELECT_CLASS: Record<(typeof KK_STATUSES)[number], string> = {
  AKTIF:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500/30",
  NONAKTIF: "border-border bg-muted text-foreground focus:ring-primary/30",
};
