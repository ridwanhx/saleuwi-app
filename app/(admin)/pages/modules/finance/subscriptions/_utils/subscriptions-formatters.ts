import type { DuesTypeOption, KartuKeluargaSummary, Tariff } from "../_types/subscriptions";

type BadgeVariant = "success" | "warning" | "info";

export function getSubscriptionBadgeVariant(status: string): BadgeVariant {
  return status.toUpperCase() === "AKTIF" ? "success" : "warning";
}

export const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export const formatRt = (nomor?: number | string | null) =>
  nomor == null ? "-" : `RT ${String(nomor).padStart(2, "0")}`;

export const getKkTitle = (kk: KartuKeluargaSummary) => kk.kepalaKeluarga?.namaLengkap ?? kk.noKk;

export function formatAlamat(kk: KartuKeluargaSummary): string {
  return [kk.alamatJalan, kk.nomorRumah].filter(Boolean).join(" No. ") || "-";
}

// Kolom @db.Date dikirim sebagai tengah malam UTC, jadi diformat di UTC agar tanggal tidak bergeser.
const DATE_FORMATS = {
  date: { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" },
  monthYear: { month: "long", year: "numeric", timeZone: "UTC" },
  dateTime: { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

export function formatDate(
  value?: string | Date | null,
  format: keyof typeof DATE_FORMATS = "date",
  fallback = "-",
): string {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat("id-ID", DATE_FORMATS[format]).format(date);
}

/** Nilai default untuk <input type="date">. */
export const todayInput = (now = new Date()) => now.toISOString().slice(0, 10);
/** Tarif yang belum berakhir; yang sudah ditutup tidak relevan untuk langganan baru. */
export const getActiveTariffs = (tariffs: Tariff[], now = new Date()) =>
  tariffs.filter((t) => !t.berlakuSampai || t.berlakuSampai.slice(0, 10) >= todayInput(now));

export const formatDuesTypeLabel = (d: DuesTypeOption) =>
  `${d.kode} — ${d.nama} (${formatRt(d.rt.nomor)})`;

