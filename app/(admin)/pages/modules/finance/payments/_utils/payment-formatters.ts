import { BERKAS_API } from "../_constants/payment";
import type { PaymentKk } from "../_types/payment";

const DATE_FORMATS = {
  date: { day: "2-digit", month: "short", year: "numeric" },
  dateTime: { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

export function formatDate(
  value?: string | Date | null,
  format: keyof typeof DATE_FORMATS = "dateTime",
  fallback = "-",
): string {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat("id-ID", DATE_FORMATS[format]).format(date);
}

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

/** Periode tagihan disimpan sebagai tanggal (@db.Date), jadi dibaca UTC agar bulan tidak bergeser. */
export function formatPeriode(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

export function getKkTitle(kk: PaymentKk): string {
  return kk.kepalaKeluarga?.namaLengkap || `KK ${kk.noKk}`;
}

export function formatRt(kk: PaymentKk): string {
  return `RT ${String(kk.rt.nomor).padStart(2, "0")}`;
}

export const getProofHref = (berkasId: string) => `${BERKAS_API}/${encodeURIComponent(berkasId)}`;
