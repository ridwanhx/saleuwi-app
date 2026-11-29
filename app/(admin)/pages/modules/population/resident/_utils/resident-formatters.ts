import { ACTIVE_STATUSES } from "../_constants/resident";
import type { Resident, ResidentStatus } from "../_types/resident";

export const isActiveStatus = (status?: string | null): boolean =>
  (ACTIVE_STATUSES as readonly string[]).includes(status ?? "");

/** Kepala keluarga aktif: bila keluar, KK wajib punya kepala pengganti. */
export const isActiveHead = (resident: Resident): boolean =>
  resident.hubunganKeluarga === "KEPALA_KELUARGA" && isActiveStatus(resident.status);

export function getLabel(
  options: readonly { id: string; label: string }[],
  value?: string | null,
  fallback = "-",
): string {
  return options.find((o) => o.id === value)?.label || value || fallback;
}

export function getStatusBadgeVariant(status: string): "success" | "warning" | "info" {
  switch (status) {
    case "TETAP":
      return "success";
    case "KONTRAK":
      return "info";
    default:
      return "warning";
  }
}

/** Pilihan awal di modal ubah status: warga aktif -> Pindah, selainnya -> kembali Tetap. */
export const defaultNextStatus = (current: string): ResidentStatus =>
  isActiveStatus(current) ? "PINDAH" : "TETAP";

/** yyyy-mm-dd menurut zona waktu lokal (untuk <input type="date">). */
export const todayInput = (): string =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

/** Kolom DATE tidak punya jam: format di UTC agar tanggalnya tidak bergeser. */
export function formatDate(value?: string | Date | null, fallback = "-"): string {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
