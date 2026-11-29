import {
  GolonganDarah,
  HubunganKeluarga,
  JenisKelamin,
  Kewarganegaraan,
  StatusPerkawinan,
} from "@/app/generated/prisma/client";
import type { WargaProfile } from "@/services/resident.service";

type Body = Record<string, unknown>;

// nilai enum harus salah satu anggota enum, selain itu -> error 400 dengan kode spesifik
export function oneOf<T extends string>(e: Record<string, T>, v: unknown, code: string): T {
  if (!Object.values(e).includes(v as T)) throw new Error(code);
  return v as T;
}

const int = (v: unknown, code: string): number => {
  const n = Number(v);
  if (v == null || v === "" || !Number.isInteger(n)) throw new Error(code);
  return n;
};
const str = (v: unknown) => String(v ?? ""); // wajib: kosong -> ditolak service
const optStr = (v: unknown) => (v == null ? null : String(v));
const optDate = (v: unknown) => (v ? new Date(v as string) : null);
const optEnum = <T extends string>(e: Record<string, T>, v: unknown, code: string) =>
  v == null ? null : oneOf(e, v, code);

// satu tabel untuk create & update: tiap field didefinisikan sekali
const parsers: { [K in keyof WargaProfile]: (v: unknown) => WargaProfile[K] } = {
  namaLengkap: str,
  jenisKelamin: (v) => oneOf(JenisKelamin, v, "INVALID_JENIS_KELAMIN"),
  tempatLahir: str,
  tanggalLahir: (v) => new Date(v as string),
  agamaId: (v) => int(v, "INVALID_AGAMA_ID"),
  pendidikanId: (v) => (v == null ? null : int(v, "INVALID_PENDIDIKAN_ID")),
  pekerjaanId: (v) => (v == null ? null : int(v, "INVALID_PEKERJAAN_ID")),
  golonganDarah: (v) => optEnum(GolonganDarah, v, "INVALID_GOLONGAN_DARAH"),
  statusPerkawinan: (v) => oneOf(StatusPerkawinan, v, "INVALID_STATUS_PERKAWINAN"),
  tanggalPerkawinan: optDate,
  hubunganKeluarga: (v) => oneOf(HubunganKeluarga, v, "INVALID_HUBUNGAN_KELUARGA"),
  kewarganegaraan: (v) => oneOf(Kewarganegaraan, v, "INVALID_KEWARGANEGARAAN"),
  noPaspor: optStr,
  noKitap: optStr,
  namaAyah: optStr,
  namaIbu: optStr,
  noHp: optStr,
};

const CREATE_REQUIRED = [
  "namaLengkap",
  "jenisKelamin",
  "tempatLahir",
  "tanggalLahir",
  "agamaId",
  "statusPerkawinan",
  "hubunganKeluarga",
] as const;

// PATCH: hanya field yang dikirim yang diproses
export function parseProfile(b: Body, force: readonly (keyof WargaProfile)[] = []) {
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(parsers) as (keyof WargaProfile)[]) {
    if (b[k] !== undefined || force.includes(k)) out[k] = parsers[k](b[k]);
  }
  return out as Partial<WargaProfile>;
}

// POST: field wajib selalu diproses, jadi yang hilang ditolak (400) alih-alih lolos sebagai undefined
export const parseCreateProfile = (b: Body) =>
  parseProfile(b, CREATE_REQUIRED) as Partial<WargaProfile> &
    Pick<WargaProfile, (typeof CREATE_REQUIRED)[number]>;
