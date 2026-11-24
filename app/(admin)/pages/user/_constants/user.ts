export const USER_STATUSES = ["AKTIF", "NONAKTIF", "TERKUNCI"] as const;

export const STATUS_FILTER_OPTIONS = [
  { id: "ALL", label: "Semua status" },
  { id: "AKTIF", label: "Aktif" },
  { id: "NONAKTIF", label: "Nonaktif" },
  { id: "TERKUNCI", label: "Terkunci" },
] as const;

export const USER_PAGE_SIZE = 5;

export const USER_ROUTES = {
  list: "/pages/user",
  detail: (id: string) => `/pages/user/detail/${id}`,
} as const;

export const STATUS_SELECT_CLASS: Record<(typeof USER_STATUSES)[number], string> = {
  AKTIF:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500/30",
  NONAKTIF: "border-border bg-muted text-foreground focus:ring-primary/30",
  TERKUNCI:
    "border-destructive/30 bg-destructive/10 text-destructive focus:ring-destructive/30",
};
