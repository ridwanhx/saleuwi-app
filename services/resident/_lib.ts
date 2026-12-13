import { Prisma } from "@/app/generated/prisma/client";
import { GolonganDarah, HubunganKeluarga, JenisKelamin, Kewarganegaraan, StatusKk, StatusPerkawinan, StatusWarga } from "@/app/generated/prisma/enums";
import { normalizeDate, normalizeOptionalText, normalizeRequiredText } from "../civil-registry/_lib";
import prisma from "@/lib/prisma";

export const NIK_REGEX = /^\d{16}$/;
export const NO_HP_REGEX = /^\+?\d{8,15}$/;
export const STATUS_AKTIF: StatusWarga[] = [StatusWarga.TETAP, StatusWarga.KONTRAK];
export const STATUS_KELUAR: StatusWarga[] = [StatusWarga.PINDAH, StatusWarga.MENINGGAL];

export type WargaProfile = {
  namaLengkap: string;
  jenisKelamin: JenisKelamin;
  tempatLahir: string;
  tanggalLahir: Date;
  agamaId: number;
  pendidikanId: number | null;
  pekerjaanId: number | null;
  golonganDarah: GolonganDarah | null;
  statusPerkawinan: StatusPerkawinan;
  tanggalPerkawinan: Date | null;
  hubunganKeluarga: HubunganKeluarga;
  kewarganegaraan: Kewarganegaraan;
  noPaspor: string | null;
  noKitap: string | null;
  namaAyah: string | null;
  namaIbu: string | null;
  noHp: string | null;
};

export function maskNik(nik: string): string {
  if (nik.length <= 8) return "********";
  return `${nik.slice(0, 6)}${"*".repeat(nik.length - 10)}${nik.slice(-4)}`;
}

export function maskNoKkValue(noKk: string): string {
  if (noKk.length <= 8) return "********";
  return `${noKk.slice(0, 6)}${"*".repeat(noKk.length - 10)}${noKk.slice(-4)}`;
}

export const HEAD_FIRST_ORDER: Record<HubunganKeluarga, number> = {
  KEPALA_KELUARGA: 0,
  SUAMI: 1,
  ISTRI: 2,
  ANAK: 3,
  MENANTU: 4,
  CUCU: 5,
  ORANG_TUA: 6,
  MERTUA: 7,
  FAMILI_LAIN: 8,
  PEMBANTU: 9,
  LAINNYA: 10,
};

export function normalizeNik(raw: string): string {
  const cleaned = raw.trim();
  if (!NIK_REGEX.test(cleaned)) throw new Error("INVALID_NIK_FORMAT");
  return cleaned;
}

// Validasi field profil; hanya field yang dikirim yang diproses (dipakai create & update).
export function normalizeProfile(p: Partial<WargaProfile>): Prisma.WargaUncheckedUpdateInput {
  const req = (v: string | undefined, max: number, code: string) =>
    v === undefined ? undefined : normalizeRequiredText(v, max, code);
  const opt = (v: string | null | undefined, max: number, code: string) =>
    v === undefined ? undefined : normalizeOptionalText(v, max, code);

  const tanggalLahir = p.tanggalLahir && normalizeDate(p.tanggalLahir, "INVALID_TANGGAL_LAHIR");
  if (tanggalLahir && tanggalLahir > new Date()) throw new Error("INVALID_TANGGAL_LAHIR");

  const noHp = opt(p.noHp, 20, "INVALID_NO_HP");
  if (noHp && !NO_HP_REGEX.test(noHp)) throw new Error("INVALID_NO_HP");

  return {
    namaLengkap: req(p.namaLengkap, 150, "INVALID_NAMA"),
    tempatLahir: req(p.tempatLahir, 100, "INVALID_TEMPAT_LAHIR"),
    tanggalLahir,
    tanggalPerkawinan:
      p.tanggalPerkawinan && normalizeDate(p.tanggalPerkawinan, "INVALID_TANGGAL_PERKAWINAN"),
    noHp,
    noPaspor: opt(p.noPaspor, 30, "INVALID_NO_PASPOR"),
    noKitap: opt(p.noKitap, 30, "INVALID_NO_KITAP"),
    namaAyah: opt(p.namaAyah, 150, "INVALID_NAMA_AYAH"),
    namaIbu: opt(p.namaIbu, 150, "INVALID_NAMA_IBU"),
    // enum & id: sudah bertipe; validasi bentuk dilakukan Zod di action layer
    jenisKelamin: p.jenisKelamin,
    agamaId: p.agamaId,
    pendidikanId: p.pendidikanId,
    pekerjaanId: p.pekerjaanId,
    golonganDarah: p.golonganDarah,
    statusPerkawinan: p.statusPerkawinan,
    hubunganKeluarga: p.hubunganKeluarga,
    kewarganegaraan: p.kewarganegaraan,
  };
}

// Constraint DB sebagai sumber kebenaran (race-safe): NIK duplikat & FK referensi (agama/pendidikan/pekerjaan)
export async function mapDbError<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2002") throw new Error("NIK_ALREADY_EXISTS");
      if (e.code === "P2003") throw new Error("REF_NOT_FOUND");
    }
    throw e;
  }
}

export async function assertKkAktif(kkId: string) {
  const kk = await prisma.kartuKeluarga.findUnique({ where: { id: kkId }, select: { status: true } });
  if (!kk) throw new Error("KK_NOT_FOUND");
  if (kk.status !== StatusKk.AKTIF) throw new Error("KK_NOT_ACTIVE");
}

export async function assertNoActiveHead(kkId: string, exceptId?: string) {
  const n = await prisma.warga.count({
    where: {
      kkId,
      hubunganKeluarga: HubunganKeluarga.KEPALA_KELUARGA,
      status: { in: STATUS_AKTIF },
      ...(exceptId ? { NOT: { id: exceptId } } : {}),
    },
  });
  if (n > 0) throw new Error("KK_ALREADY_HAS_KEPALA");
}