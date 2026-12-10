export const RECIPIENT_STATUSES = [
  "USULAN",
  "TERVERIFIKASI",
  "AKTIF",
  "DICABUT",
  "SELESAI",
] as const;

type RecipientStatusId = (typeof RECIPIENT_STATUSES)[number];

export const RECIPIENT_STATUS_LABEL: Record<RecipientStatusId, string> = {
  USULAN: "Usulan",
  TERVERIFIKASI: "Terverifikasi",
  AKTIF: "Aktif",
  DICABUT: "Dicabut",
  SELESAI: "Selesai",
};

export const STATUS_FILTER_OPTIONS: { id: "ALL" | RecipientStatusId; label: string }[] = [
  { id: "ALL", label: "Semua status" },
  ...RECIPIENT_STATUSES.map((id) => ({ id, label: RECIPIENT_STATUS_LABEL[id] })),
];

export const RECIPIENT_PAGE_SIZE = 10;

export const SOCIAL_ASSISTANCE_ROUTES = {
  recipients: "/pages/modules/population/social-assistance",
  programs: "/pages/modules/population/social-assistance/program",
} as const;

export const STATUS_SELECT_CLASS: Record<RecipientStatusId, string> = {
  USULAN:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400 focus:ring-amber-500/30",
  TERVERIFIKASI:
    "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400 focus:ring-sky-500/30",
  AKTIF:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500/30",
  DICABUT:
    "border-destructive/30 bg-destructive/10 text-destructive focus:ring-destructive/30",
  SELESAI: "border-border bg-muted text-muted-foreground focus:ring-primary/30",
};
