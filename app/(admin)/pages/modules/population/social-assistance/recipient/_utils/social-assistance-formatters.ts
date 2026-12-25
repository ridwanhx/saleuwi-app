import { RECIPIENT_STATUSES } from "../_constants/social-assistance";
import type { Recipient, RecipientStatus } from "../_types/social-assistance";

/** Status valid untuk <select>/form; nilai tak dikenal jatuh ke USULAN. */
export function toRecipientStatus(status?: string | null): RecipientStatus {
  const normalized = (status || "USULAN").toUpperCase();
  return RECIPIENT_STATUSES.find((s) => s === normalized) ?? "USULAN";
}

export function getFamilyTitle(recipient: Recipient): string {
  return recipient.familyCard.headOfFamily?.namaLengkap ?? "Tanpa kepala keluarga";
}

/** "yyyy-mm-dd" untuk <input type="date">. */
export const toDateInput = (value?: string | null): string => (value ? value.slice(0, 10) : "");

// Kolom @db.Date disimpan tengah malam UTC; paksa UTC agar tanggal tidak bergeser.
const DATE_FORMAT = {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
} satisfies Intl.DateTimeFormatOptions;

export function formatDate(value?: string | Date | null, fallback = "-"): string {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat("id-ID", DATE_FORMAT).format(date);
}

export const formatPeriod = (start: string, end?: string | null): string =>
  `${formatDate(start)} – ${end ? formatDate(end) : "Sekarang"}`;
