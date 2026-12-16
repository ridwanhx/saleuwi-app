import { Prisma } from "@/app/generated/prisma/client";
import { decryptNoKk } from "@/lib/nik-crypto";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HAS_CONTROL_REGEX = /[\x00-\x1F\x7F]/;

export type SocialAssistanceScopeFilter = {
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

export function normalizeOptionalText(
  raw: string | null | undefined,
  maxLen: number,
  errorCode: string
): string | null {
  if (raw == null) return null;
  const cleaned = raw.trim();
  if (!cleaned) return null;
  if (cleaned.length > maxLen || HAS_CONTROL_REGEX.test(cleaned)) {
    throw new Error(errorCode);
  }
  return cleaned;
}

export function normalizeDate(raw: Date | string, errorCode: string): Date {
  const date = raw instanceof Date ? raw : new Date(raw);
  if (Number.isNaN(date.getTime())) throw new Error(errorCode);
  return date;
}

export function maskFamilyCardNumber(noKk: string): string {
  if (noKk.length <= 8) return "********";
  return `${noKk.slice(0, 6)}${"*".repeat(noKk.length - 10)}${noKk.slice(-4)}`;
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

export const PROGRAM_SELECT = {
  id: true,
  nama: true,
  penyelenggara: true,
  deskripsi: true,
  isAktif: true,
} satisfies Prisma.ProgramBansosSelect;

export const RECIPIENT_SELECT = {
  id: true,
  programBansosId: true,
  kkId: true,
  periodeMulai: true,
  periodeSelesai: true,
  status: true,
  noReferensi: true,
  berkasId: true,
  catatan: true,
  programBansos: {
    select: { id: true, nama: true, penyelenggara: true, isAktif: true },
  },
  kartuKeluarga: {
    select: {
      id: true,
      noKkEnc: true,
      alamatJalan: true,
      nomorRumah: true,
      status: true,
      rtId: true,
      rt: { select: { id: true, nomor: true, nama: true, rwId: true } },
      warga: {
        where: { hubunganKeluarga: "KEPALA_KELUARGA" },
        take: 1,
        select: { id: true, namaLengkap: true },
      },
    },
  },
  berkas: {
    select: { id: true, namaAsli: true, mimeType: true, ukuranBytes: true },
  },
} satisfies Prisma.PenerimaBansosSelect;

export type RecipientRow = Prisma.PenerimaBansosGetPayload<{
  select: typeof RECIPIENT_SELECT;
}>;

export function formatRecipient(row: RecipientRow, shouldMask: boolean) {
  const plainNoKk = decryptNoKk(row.kartuKeluarga.noKkEnc);

  return {
    id: row.id,
    programBansosId: row.programBansosId,
    kkId: row.kkId,
    periodeMulai: row.periodeMulai,
    periodeSelesai: row.periodeSelesai,
    status: row.status,
    noReferensi: row.noReferensi,
    berkasId: row.berkasId,
    catatan: row.catatan,
    program: row.programBansos,
    familyCard: {
      id: row.kartuKeluarga.id,
      noKk: shouldMask ? maskFamilyCardNumber(plainNoKk) : plainNoKk,
      alamatJalan: row.kartuKeluarga.alamatJalan,
      nomorRumah: row.kartuKeluarga.nomorRumah,
      status: row.kartuKeluarga.status,
      rt: row.kartuKeluarga.rt,
      headOfFamily: row.kartuKeluarga.warga[0] ?? null,
    },
    attachment: row.berkas
      ? {
          id: row.berkas.id,
          namaAsli: row.berkas.namaAsli,
          mimeType: row.berkas.mimeType,
          ukuranBytes: Number(row.berkas.ukuranBytes),
        }
      : null,
  };
}