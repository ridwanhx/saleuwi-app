import type { CashEntry } from "../_types/cash-book";

export const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

/** Kolom DATE tiba sebagai tengah malam UTC, jadi diformat dalam UTC. */
export const formatDate = (value: string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));

/** YYYY-MM-DD menurut zona waktu perangkat. */
export const toDateInput = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** Saldo berjalan; dihitung sebelum filter agar angkanya tetap benar. */
export function withRunningBalance(entries: CashEntry[], saldoAwal: number) {
  let saldo = saldoAwal;
  return entries.map((entry) => {
    saldo += entry.kategori.arah === "MASUK" ? entry.nominal : -entry.nominal;
    return { ...entry, saldo };
  });
}
