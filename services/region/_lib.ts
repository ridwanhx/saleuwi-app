import { Prisma } from "@/app/generated/prisma/client";

// ---------- validators ----------
const UNSAFE_CHARS = /[<>]|[\x00-\x1F\x7F]/;
const RW_CODE = /^[A-Z0-9_-]{2,20}$/;
const SETTING_KEY = /^[a-z0-9._-]{1,60}$/;

export function fail(code: string): never {
  throw new Error(code);
}

export function text(raw: string, code: string, max = 100): string {
  const v = raw.trim().replace(/\s+/g, " ");
  return !v || v.length > max || UNSAFE_CHARS.test(v) ? fail(code) : v;
}

export function optionalText(raw: string | null | undefined, code: string): string | null {
  return raw == null || !raw.trim() ? null : text(raw, code);
}

export function requiredId(raw: string, code: string): string {
  const v = raw.trim();
  return !v || UNSAFE_CHARS.test(v) ? fail(code) : v;
}

export function rwCode(raw: string): string {
  const v = raw.trim().toUpperCase().replace(/\s+/g, "");
  return RW_CODE.test(v) ? v : fail("INVALID_RW_CODE_FORMAT");
}

export function rtNumber(n: number): number {
  return Number.isInteger(n) && n >= 1 && n <= 999 ? n : fail("INVALID_RT_NUMBER");
}

export function settingKey(raw: string): string {
  const v = raw.trim().toLowerCase();
  return SETTING_KEY.test(v) ? v : fail("INVALID_SETTING_KEY");
}

// Terjemahkan error Prisma (unique / FK / not found) ke kode error domain.
export async function mapDbError<T>(op: Promise<T>, map: Record<string, string>): Promise<T> {
  try {
    return await op;
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && map[e.code]) {
      throw new Error(map[e.code]);
    }
    throw e;
  }
}

// ---------- shared selects ----------
export const RW_SELECT = {
  id: true,
  kode: true,
  nama: true,
  kelurahan: true,
  kecamatan: true,
  kotaKabupaten: true,
  provinsi: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.RwSelect;

export const RW_BRIEF = {
  id: true,
  kode: true,
  nama: true,
  kelurahan: true,
  kecamatan: true,
} satisfies Prisma.RwSelect;

export const RT_SELECT = {
  id: true,
  rwId: true,
  nomor: true,
  nama: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.RtSelect;

// ==========================================
// RW
// ==========================================

export const RW_TEXT_FIELDS = {
  nama: "INVALID_RW_NAME",
  kelurahan: "INVALID_KELURAHAN",
  kecamatan: "INVALID_KECAMATAN",
  kotaKabupaten: "INVALID_KOTA_KABUPATEN",
  provinsi: "INVALID_PROVINSI",
} as const;

export type RwInput = { kode: string } & Record<keyof typeof RW_TEXT_FIELDS, string>;

// Normalisasi hanya field yang dikirim (dipakai create & update).
export function parseRw(payload: Partial<RwInput>): Partial<RwInput> {
  const data: Partial<RwInput> = {};
  if (payload.kode !== undefined) data.kode = rwCode(payload.kode);
  for (const key of Object.keys(RW_TEXT_FIELDS) as (keyof typeof RW_TEXT_FIELDS)[]) {
    const value = payload[key];
    if (value !== undefined) data[key] = text(value, RW_TEXT_FIELDS[key]);
  }
  return data;
}

// RT
export const RT_DB_ERRORS = {
  P2002: "RT_NUMBER_ALREADY_EXISTS_IN_RW",
  P2003: "RW_NOT_FOUND",
};