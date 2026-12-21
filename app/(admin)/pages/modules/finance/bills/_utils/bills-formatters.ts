import type { DuesTypeOption, KartuKeluargaSummary, Tariff } from "../_types/bills";

type BadgeVariant = "success" | "warning" | "info";

export function getBillBadgeVariant(status: string): BadgeVariant {
  switch (status.toUpperCase()) {
    case "LUNAS":
      return "success";
    case "MENUNGGU_VERIFIKASI":
      return "info";
    default:
      return "warning";
  }
}

export function formatPeriode(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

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

/** Nilai default untuk <input type="date"> dan <input type="month">. */
export const todayInput = (now = new Date()) => now.toISOString().slice(0, 10);
export const currentPeriode = (now = new Date()) => now.toISOString().slice(0, 7);

/** Tagihan belum bayar yang jatuh temponya sudah lewat (perbandingan tanggal saja). */
export const isOverdue = (bill: { status: string; jatuhTempo: string }, now = new Date()) =>
  bill.status === "BELUM_BAYAR" && bill.jatuhTempo.slice(0, 10) < todayInput(now);

/** Tarif yang belum berakhir; yang sudah ditutup tidak relevan untuk langganan baru. */
export const getActiveTariffs = (tariffs: Tariff[], now = new Date()) =>
  tariffs.filter((t) => !t.berlakuSampai || t.berlakuSampai.slice(0, 10) >= todayInput(now));

export const formatDuesTypeLabel = (d: DuesTypeOption) =>
  `${d.kode} — ${d.nama} (${formatRt(d.rt.nomor)})`;

/** Daftar RT unik, diturunkan dari jenis iuran yang sudah di-load. */
export function getRtOptions(duesTypes: DuesTypeOption[]) {
  const map = new Map<string, string>();
  duesTypes.forEach((d) => map.set(d.rtId, `${formatRt(d.rt.nomor)} / RW ${d.rt.rw.kode}`));
  return Array.from(map, ([id, label]) => ({ id, label }));
}
