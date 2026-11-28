import { KK_STATUSES } from "../_constants/civil-registry";
import type { KartuKeluarga, KkStatus } from "../_types/civil-registry";

export function normalizeKkStatus(status?: string | null): string {
  return (status || "AKTIF").toUpperCase();
}

/** Status valid untuk <select>/form; nilai tak dikenal jatuh ke AKTIF. */
export function toKkStatus(status?: string | null): KkStatus {
  const normalized = normalizeKkStatus(status);
  return KK_STATUSES.find((s) => s === normalized) ?? "AKTIF";
}

export function getKkTitle(
  kk: Pick<KartuKeluarga, "kepalaKeluarga" | "noKk">,
): string {
  return kk.kepalaKeluarga?.namaLengkap || `KK ${kk.noKk}`;
}

/** Status KK maupun status warga (Tetap/Kontrak/Pindah/Meninggal). */
export function getStatusBadgeVariant(
  status: string,
): "success" | "warning" | "info" {
  switch (status.toUpperCase()) {
    case "AKTIF":
    case "TETAP":
      return "success";
    case "NONAKTIF":
    case "PINDAH":
    case "MENINGGAL":
      return "warning";
    default:
      return "info";
  }
}

type Rt = {
  nomor?: number | null;
  rw?: { kode?: string | null; nama?: string | null } | null;
} | null;

export function formatWilayah(rt: Rt | undefined, fallback = "-"): string {
  const hasRt = rt?.nomor != null;
  const rwText = rt?.rw?.kode ? `RW ${rt.rw.kode}` : rt?.rw?.nama;
  if (!hasRt && !rwText) return fallback;

  const rtText = hasRt ? `RT ${String(rt?.nomor).padStart(2, "0")}` : "RT -";
  return rwText ? `${rtText} / ${rwText}` : rtText;
}

export function formatAlamat(
  kk: Pick<KartuKeluarga, "alamatJalan" | "blok" | "nomorRumah">,
): string {
  return `${kk.alamatJalan}${kk.blok ? `, Blok ${kk.blok}` : ""} No. ${kk.nomorRumah}`;
}

/** "KEPALA_KELUARGA" -> "Kepala Keluarga". */
export function formatLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** Kolom tanggal di DB bertipe DATE (tanpa jam) -> format di UTC agar tidak bergeser hari. */
export function formatDate(
  value?: string | Date | null,
  fallback = "-",
): string {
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
