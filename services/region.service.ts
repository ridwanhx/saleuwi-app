import prisma from "@/lib/prisma";
import { Prisma } from "@/app/generated/prisma/client";

// ---------- validators ----------
const UNSAFE_CHARS = /[<>]|[\x00-\x1F\x7F]/;
const RW_CODE = /^[A-Z0-9_-]{2,20}$/;
const SETTING_KEY = /^[a-z0-9._-]{1,60}$/;

function fail(code: string): never {
  throw new Error(code);
}

function text(raw: string, code: string, max = 100): string {
  const v = raw.trim().replace(/\s+/g, " ");
  return !v || v.length > max || UNSAFE_CHARS.test(v) ? fail(code) : v;
}

function optionalText(raw: string | null | undefined, code: string): string | null {
  return raw == null || !raw.trim() ? null : text(raw, code);
}

function requiredId(raw: string, code: string): string {
  const v = raw.trim();
  return !v || UNSAFE_CHARS.test(v) ? fail(code) : v;
}

function rwCode(raw: string): string {
  const v = raw.trim().toUpperCase().replace(/\s+/g, "");
  return RW_CODE.test(v) ? v : fail("INVALID_RW_CODE_FORMAT");
}

function rtNumber(n: number): number {
  return Number.isInteger(n) && n >= 1 && n <= 999 ? n : fail("INVALID_RT_NUMBER");
}

function settingKey(raw: string): string {
  const v = raw.trim().toLowerCase();
  return SETTING_KEY.test(v) ? v : fail("INVALID_SETTING_KEY");
}

// Terjemahkan error Prisma (unique / FK / not found) ke kode error domain.
async function mapDbError<T>(op: Promise<T>, map: Record<string, string>): Promise<T> {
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
const RW_SELECT = {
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

const RW_BRIEF = {
  id: true,
  kode: true,
  nama: true,
  kelurahan: true,
  kecamatan: true,
} satisfies Prisma.RwSelect;

const RT_SELECT = {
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

const RW_TEXT_FIELDS = {
  nama: "INVALID_RW_NAME",
  kelurahan: "INVALID_KELURAHAN",
  kecamatan: "INVALID_KECAMATAN",
  kotaKabupaten: "INVALID_KOTA_KABUPATEN",
  provinsi: "INVALID_PROVINSI",
} as const;

type RwInput = { kode: string } & Record<keyof typeof RW_TEXT_FIELDS, string>;

// Normalisasi hanya field yang dikirim (dipakai create & update).
function parseRw(payload: Partial<RwInput>): Partial<RwInput> {
  const data: Partial<RwInput> = {};
  if (payload.kode !== undefined) data.kode = rwCode(payload.kode);
  for (const key of Object.keys(RW_TEXT_FIELDS) as (keyof typeof RW_TEXT_FIELDS)[]) {
    const value = payload[key];
    if (value !== undefined) data[key] = text(value, RW_TEXT_FIELDS[key]);
  }
  return data;
}

export function retrieveRws() {
  return prisma.rw.findMany({
    select: { ...RW_SELECT, _count: { select: { rt: true, userRoles: true } } },
    orderBy: [{ kode: "asc" }, { nama: "asc" }],
  });
}

export async function retrieveRwById(id: string) {
  const rw = await prisma.rw.findUnique({
    where: { id: requiredId(id, "RW_ID_REQUIRED") },
    select: {
      ...RW_SELECT,
      rt: {
        select: {
          id: true,
          nomor: true,
          nama: true,
          createdAt: true,
          _count: { select: { kartuKeluarga: true, userRoles: true } },
        },
        orderBy: { nomor: "asc" },
      },
    },
  });
  return rw ?? fail("RW_NOT_FOUND");
}

export function createRw(payload: RwInput) {
  return mapDbError(
    prisma.rw.create({
      data: parseRw(payload) as RwInput,
      select: RW_SELECT,
    }),
    { P2002: "RW_CODE_ALREADY_EXISTS" }
  );
}

export function updateRw(id: string, payload: Partial<RwInput>) {
  const rwId = requiredId(id, "RW_ID_REQUIRED");
  return mapDbError(
    prisma.rw.update({
      where: { id: rwId },
      data: parseRw(payload),
      select: RW_SELECT,
    }),
    { P2002: "RW_CODE_ALREADY_EXISTS", P2025: "RW_NOT_FOUND" }
  );
}

export async function deleteRw(id: string) {
  const rwId = requiredId(id, "RW_ID_REQUIRED");

  const rw = await prisma.rw.findUnique({
    where: { id: rwId },
    select: { _count: { select: { rt: true, userRoles: true } } },
  });
  if (!rw) fail("RW_NOT_FOUND");
  if (rw._count.rt > 0) fail("RW_HAS_RT");
  if (rw._count.userRoles > 0) fail("RW_HAS_ROLE_ASSIGNMENTS");

  return prisma.rw.delete({
    where: { id: rwId },
    select: { id: true, kode: true, nama: true },
  });
}

// ==========================================
// RT
// ==========================================

export function retrieveRts(filters?: { rwId?: string }) {
  const rwId = filters?.rwId?.trim()
    ? requiredId(filters.rwId, "INVALID_RW_ID")
    : undefined;

  return prisma.rt.findMany({
    where: { rwId },
    select: {
      ...RT_SELECT,
      rw: { select: RW_BRIEF },
      _count: { select: { kartuKeluarga: true, userRoles: true, settings: true } },
    },
    orderBy: [{ rw: { kode: "asc" } }, { nomor: "asc" }],
  });
}

export async function retrieveRtById(id: string) {
  const rt = await prisma.rt.findUnique({
    where: { id: requiredId(id, "RT_ID_REQUIRED") },
    select: {
      ...RT_SELECT,
      rw: { select: { ...RW_BRIEF, kotaKabupaten: true, provinsi: true } },
      settings: {
        select: { kunci: true, nilai: true, updatedAt: true },
        orderBy: { kunci: "asc" },
      },
      _count: { select: { kartuKeluarga: true, userRoles: true } },
    },
  });
  return rt ?? fail("RT_NOT_FOUND");
}

const RT_DB_ERRORS = {
  P2002: "RT_NUMBER_ALREADY_EXISTS_IN_RW",
  P2003: "RW_NOT_FOUND",
};

export function createRt(payload: { rwId: string; nomor: number; nama?: string | null }) {
  return mapDbError(
    prisma.rt.create({
      data: {
        rwId: requiredId(payload.rwId, "RW_ID_REQUIRED"),
        nomor: rtNumber(payload.nomor),
        nama: optionalText(payload.nama, "INVALID_RT_NAME"),
      },
      select: RT_SELECT,
    }),
    RT_DB_ERRORS
  );
}

export function updateRt(
  id: string,
  payload: { rwId?: string; nomor?: number; nama?: string | null }
) {
  const rtId = requiredId(id, "RT_ID_REQUIRED");
  return mapDbError(
    prisma.rt.update({
      where: { id: rtId },
      data: {
        ...(payload.rwId !== undefined && { rwId: requiredId(payload.rwId, "RW_ID_REQUIRED") }),
        ...(payload.nomor !== undefined && { nomor: rtNumber(payload.nomor) }),
        ...(payload.nama !== undefined && { nama: optionalText(payload.nama, "INVALID_RT_NAME") }),
      },
      select: RT_SELECT,
    }),
    { ...RT_DB_ERRORS, P2025: "RT_NOT_FOUND" }
  );
}

export async function deleteRt(id: string) {
  const rtId = requiredId(id, "RT_ID_REQUIRED");

  const rt = await prisma.rt.findUnique({
    where: { id: rtId },
    select: { _count: { select: { kartuKeluarga: true, userRoles: true } } },
  });
  if (!rt) fail("RT_NOT_FOUND");
  if (rt._count.kartuKeluarga > 0) fail("RT_HAS_KK");
  if (rt._count.userRoles > 0) fail("RT_HAS_ROLE_ASSIGNMENTS");

  return prisma.rt.delete({ where: { id: rtId }, select: RT_SELECT });
}

// ==========================================
// RT SETTINGS
// ==========================================

export function upsertRtSetting(payload: {
  rtId: string;
  kunci: string;
  nilai: Prisma.InputJsonValue;
}) {
  const rtId = requiredId(payload.rtId, "RT_ID_REQUIRED");
  const kunci = settingKey(payload.kunci);

  return mapDbError(
    prisma.rtSetting.upsert({
      where: { rtId_kunci: { rtId, kunci } },
      create: { rtId, kunci, nilai: payload.nilai },
      update: { nilai: payload.nilai },
      select: { rtId: true, kunci: true, nilai: true, createdAt: true, updatedAt: true },
    }),
    { P2003: "RT_NOT_FOUND" }
  );
}