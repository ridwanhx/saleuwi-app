import type { User } from "../_types/user";

export function normalizeUserStatus(status?: string | null): string {
  return (status || "AKTIF").toUpperCase();
}

export function getUserTitle(user: User): string {
  return user.email || user.nik || user.noHp || `User (${user.id.slice(0, 8)}...)`;
}

export function getStatusBadge(status?: string | null) {
  switch (normalizeUserStatus(status)) {
    case "AKTIF":
      return { label: "Aktif", variant: "success" as const };
    case "NONAKTIF":
      return { label: "Nonaktif", variant: "secondary" as const };
    case "TERKUNCI":
      return { label: "Terkunci", variant: "destructive" as const };
    default:
      return { label: status || "-", variant: "secondary" as const };
  }
}

export function formatDateTime(value?: string | Date | null): string {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}