import { StatusWarga } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";

export const NO_KK_REGEX = /^\d{16}$/;
export const HAS_HTML_OR_CONTROL_REGEX = /[<>]|[\x00-\x1F\x7F]/;
export const STATUS_WARGA_AKTIF = [StatusWarga.TETAP, StatusWarga.KONTRAK];

export function hasUnsafeCharacters(value: string): boolean {
  return HAS_HTML_OR_CONTROL_REGEX.test(value);
}

export function normalizeNoKk(raw: string): string {
  const cleaned = raw.trim();
  if (!NO_KK_REGEX.test(cleaned)) {
    throw new Error("INVALID_NO_KK_FORMAT");
  }
  return cleaned;
}

// Teks wajib: trim, tolak karakter HTML/kontrol, tolak kosong & melebihi panjang kolom
export function normalizeRequiredText(raw: string, max: number, errorCode: string): string {
  const cleaned = raw.trim();
  if (!cleaned || cleaned.length > max || hasUnsafeCharacters(cleaned)) {
    throw new Error(errorCode);
  }
  return cleaned;
}

// Teks opsional: kosong -> null
export function normalizeOptionalText(
  raw: string | null | undefined,
  max: number,
  errorCode: string
): string | null {
  return raw?.trim() ? normalizeRequiredText(raw, max, errorCode) : null;
}

export function normalizeDate(raw: Date, errorCode: string): Date {
  if (!(raw instanceof Date) || Number.isNaN(raw.getTime())) {
    throw new Error(errorCode);
  }
  return raw;
}

export function maskNoKk(noKk: string): string {
  if (noKk.length <= 8) return "********";
  return `${noKk.slice(0, 6)}${"*".repeat(noKk.length - 10)}${noKk.slice(-4)}`;
}

export async function assertRtExists(rtId: string) {
  if (hasUnsafeCharacters(rtId)) throw new Error("INVALID_RT_ID");
  const rt = await prisma.rt.findUnique({ where: { id: rtId }, select: { id: true } });
  if (!rt) throw new Error("RT_NOT_FOUND");
}

export async function getKkScope(id: string) {
  const kkId = id.trim();
  if (!kkId) throw new Error("KK_ID_REQUIRED");

  const kk = await prisma.kartuKeluarga.findUnique({
    where: { id: kkId },
    select: { id: true, rtId: true, rt: { select: { rwId: true } } },
  });
  if (!kk) throw new Error("KK_NOT_FOUND");
  return { kkId: kk.id, rtId: kk.rtId, rwId: kk.rt.rwId };
}