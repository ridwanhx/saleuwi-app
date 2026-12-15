import { TARIFF_STATUS_META } from "../_constants/dues-type";
import type {
  DuesType,
  DuesTypeRt,
  DuesTypeStatus,
  RtOption,
  Tariff,
  TariffStatus,
} from "../_types/dues-type";

export const toDuesTypeStatus = (isAktif: boolean): DuesTypeStatus =>
  isAktif ? "AKTIF" : "NONAKTIF";

export const getStatusBadgeVariant = (isAktif: boolean): "success" | "warning" =>
  isAktif ? "success" : "warning";

export const getTariffBadge = (status: TariffStatus) => TARIFF_STATUS_META[status];

export function formatWilayah(rt: DuesTypeRt): string {
  return `RT ${String(rt.nomor).padStart(2, "0")} / RW ${rt.rw.kode}`;
}

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export const formatRupiah = (value: number) => rupiah.format(value);

function formatWith(
  value: string | Date | null | undefined,
  options: Intl.DateTimeFormatOptions,
  fallback: string,
): string {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat("id-ID", options).format(date);
}

/** Kolom DATE (berlaku mulai/sampai) disimpan UTC; paksa UTC agar tanggal tidak bergeser. */
export const formatDateOnly = (value?: string | null, fallback = "-") =>
  formatWith(value, { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }, fallback);

export const formatDateTime = (value?: string | Date | null, fallback = "-") =>
  formatWith(
    value,
    { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" },
    fallback,
  );

/** Tanggal lokal hari ini dalam format YYYY-MM-DD (cocok untuk <input type="date">). */
export const todayISO = () => new Date().toLocaleDateString("en-CA");

export function getTariffStatus(tariff: Tariff, today = todayISO()): TariffStatus {
  if (tariff.berlakuMulai.slice(0, 10) > today) return "AKAN_DATANG";
  const end = tariff.berlakuSampai?.slice(0, 10);
  return end && end < today ? "BERAKHIR" : "BERLAKU";
}

export const getActiveTariffs = (tariffs: Tariff[], today = todayISO()) =>
  tariffs.filter((tariff) => getTariffStatus(tariff, today) === "BERLAKU");

/** "Rp 25.000" bila seragam, "Rp 25.000 – Rp 50.000" bila bervariasi, null bila kosong. */
export function formatTariffRange(tariffs: Tariff[]): string | null {
  if (tariffs.length === 0) return null;
  const nominals = tariffs.map((tariff) => tariff.nominal);
  const min = Math.min(...nominals);
  const max = Math.max(...nominals);
  return min === max ? formatRupiah(min) : `${formatRupiah(min)} – ${formatRupiah(max)}`;
}

/** Pilihan RT untuk form create, diturunkan dari data yang sudah dimuat. */
export function getRtOptions(duesTypes: DuesType[]): RtOption[] {
  const unique = new Map<string, DuesTypeRt>();
  duesTypes.forEach((item) => unique.set(item.rt.id, item.rt));

  return [...unique.values()]
    .sort((a, b) => a.rw.kode.localeCompare(b.rw.kode) || a.nomor - b.nomor)
    .map((rt) => ({ id: rt.id, label: formatWilayah(rt) }));
}
