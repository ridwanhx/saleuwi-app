import { USER_STATUSES } from "../_constants/user";
import type { User, UserStatus } from "../_types/user";

export function normalizeUserStatus(status?: string | null): string {
  return (status || "AKTIF").toUpperCase();
}

/** Status valid untuk <select>/form; nilai tak dikenal jatuh ke AKTIF. */
export function toUserStatus(status?: string | null): UserStatus {
  const normalized = normalizeUserStatus(status);
  return USER_STATUSES.find((s) => s === normalized) ?? "AKTIF";
}

export function getUserTitle(user: User): string {
  return user.email || user.nik || user.noHp || `User (${user.id.slice(0, 8)}...)`;
}

export function getStatusBadgeVariant(status: string): "success" | "warning" | "info" {
  switch (status.toUpperCase()) {
    case "AKTIF":
      return "success";
    case "TERKUNCI":
    case "NONAKTIF":
      return "warning";
    default:
      return "info";
  }
}

const DATE_FORMATS = {
  dateTimeMedium: { dateStyle: "medium", timeStyle: "short" },
  monthYear: { month: "short", year: "numeric" },
  dateTime: { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" },
  date: { day: "2-digit", month: "short", year: "numeric" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

export function formatDate(
  value?: string | Date | null,
  format: keyof typeof DATE_FORMATS = "dateTimeMedium",
  fallback = "-",
): string {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat("id-ID", DATE_FORMATS[format]).format(date);
}
