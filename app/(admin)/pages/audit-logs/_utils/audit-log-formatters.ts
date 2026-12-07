import type { AuditLog } from "../_types/audit-log";

const toISO = (day: string, time: string) =>
  day ? new Date(`${day}T${time}`).toISOString() : "";

/** YYYY-MM-DD (zona waktu lokal) -> ISO awal hari; "" bila kosong. */
export const startOfDayISO = (day: string) => toISO(day, "00:00:00.000");

/** YYYY-MM-DD (zona waktu lokal) -> ISO akhir hari, supaya hari terakhir ikut terfilter. */
export const endOfDayISO = (day: string) => toISO(day, "23:59:59.999");

export function formatWilayah({ rw, rt }: Pick<AuditLog, "rw" | "rt">): string {
  const parts = [
    rw && `RW ${rw.kode}`,
    rt && `RT ${String(rt.nomor).padStart(2, "0")}`,
  ].filter(Boolean);
  return parts.join(" / ") || "-";
}

export function formatJson(value: unknown): string {
  return value == null ? "-" : JSON.stringify(value, null, 2);
}
