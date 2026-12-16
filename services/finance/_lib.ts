import { Prisma } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DUES_CODE_REGEX = /^[A-Z0-9_-]{2,20}$/;
const HAS_CONTROL_REGEX = /[\x00-\x1F\x7F]/;

export type FinanceScopeFilter = {
  isGlobal?: boolean;
  rwIds: string[];
  rtIds: string[];
  kkId?: string | null;
};

export function normalizeUuid(raw: string, errorCode: string): string {
  const cleaned = raw.trim();
  if (!cleaned || !UUID_REGEX.test(cleaned)) throw new Error(errorCode);
  return cleaned;
}

export function normalizeDuesCode(raw: string): string {
  const cleaned = raw.trim().toUpperCase();
  if (!DUES_CODE_REGEX.test(cleaned)) throw new Error("INVALID_DUES_CODE");
  return cleaned;
}

export function normalizeRequiredText(
  raw: string,
  maxLen: number,
  errorCode: string
): string {
  const cleaned = raw.trim();
  if (!cleaned || cleaned.length > maxLen || HAS_CONTROL_REGEX.test(cleaned)) {
    throw new Error(errorCode);
  }
  return cleaned;
}

export function normalizeDate(raw: Date | string, errorCode: string): Date {
  const date = raw instanceof Date ? raw : new Date(raw);
  if (Number.isNaN(date.getTime())) throw new Error(errorCode);
  return date;
}

export function normalizeNonNegativeRupiah(
  raw: number | bigint,
  errorCode = "INVALID_NOMINAL"
): bigint {
  if (typeof raw === "bigint") {
    if (raw < BigInt(0)) throw new Error(errorCode);
    return raw;
  }
  if (!Number.isSafeInteger(raw) || raw < 0) {
    throw new Error(errorCode);
  }
  return BigInt(raw);
}

export async function assertRtExists(rtId: string) {
  const rt = await prisma.rt.findUnique({
    where: { id: rtId },
    select: { id: true, rwId: true, nomor: true },
  });
  if (!rt) throw new Error("RT_NOT_FOUND");
  return rt;
}

export async function mapDbError<T>(
  op: Promise<T>,
  map: Record<string, string>
): Promise<T> {
  try {
    return await op;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && map[err.code]) {
      throw new Error(map[err.code]);
    }
    throw err;
  }
}

export function serializeTarif<T extends { nominal: bigint }>(row: T) {
  return {
    ...row,
    nominal: Number(row.nominal),
  };
}

export function normalizePeriode(raw: string): Date {
  const cleaned = raw.trim();
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(cleaned)) {
    throw new Error("INVALID_PERIODE");
  }
  const [year, month] = cleaned.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1));
}

export function defaultJatuhTempo(periode: Date): Date {
  return new Date(Date.UTC(periode.getUTCFullYear(), periode.getUTCMonth(), 10));
}

export function normalizePositiveRupiah(
  raw: number | bigint,
  errorCode = "INVALID_NOMINAL"
): bigint {
  const val = normalizeNonNegativeRupiah(raw, errorCode);
  if (val <= BigInt(0)) throw new Error(errorCode);
  return val;
}

export function normalizeOptionalText(
  raw: string | null | undefined,
  max: number,
  errorCode: string
): string | null {
  return raw?.trim() ? normalizeRequiredText(raw, max, errorCode) : null;
}