import { StatusUser } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";

const NIK_REGEX = /^\d{16}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HAS_HTML_OR_CONTROL_REGEX = /[<>]|[\x00-\x1F\x7F]/;

function hasUnsafeCharacters(value: string): boolean {
  return HAS_HTML_OR_CONTROL_REGEX.test(value);
}

function normalizeToE164(phone: string): string {
  if (hasUnsafeCharacters(phone)) {
    throw new Error("INVALID_PHONE_FORMAT");
  }

  let cleaned = phone.replace(/[\s\-()]/g, "");

  if (cleaned.startsWith("0")) {
    cleaned = "+62" + cleaned.slice(1);
  } else if (cleaned.startsWith("62")) {
    cleaned = "+" + cleaned;
  }

  const e164Regex = /^\+[1-9]\d{6,14}$/;
  if (!e164Regex.test(cleaned)) {
    throw new Error("INVALID_PHONE_FORMAT");
  }

  return cleaned;
}

function normalizeNik(rawNik: string): string {
  const cleaned = rawNik.trim();
  if (!NIK_REGEX.test(cleaned)) {
    throw new Error("INVALID_NIK_FORMAT");
  }
  return cleaned;
}

function normalizeEmail(rawEmail: string): string {
  const cleaned = rawEmail.trim().toLowerCase();
  if (hasUnsafeCharacters(cleaned) || !EMAIL_REGEX.test(cleaned)) {
    throw new Error("INVALID_EMAIL_FORMAT");
  }
  return cleaned;
}

export async function updateUser(
  id: string,
  payload: {
    nik?: string | null;
    email?: string | null;
    noHp?: string | null;
    passwordHash?: string | null;
    wargaId?: string | null;
    status?: StatusUser;
    emailVerifiedAt?: Date | null;
  }
) {
  const userId = id.trim();
  if (!userId) {
    throw new Error("USER_ID_REQUIRED");
  }

  const existingUser = await prisma.user.findFirst({
    where: {
      id: userId,
      deletedAt: null,
    },
    select: {
      id: true,
      nik: true,
      email: true,
      noHp: true,
      wargaId: true,
      status: true,
    },
  });

  if (!existingUser) {
    throw new Error("USER_NOT_FOUND");
  }

  const nextNik =
    payload.nik !== undefined
      ? payload.nik?.trim()
        ? normalizeNik(payload.nik)
        : null
      : existingUser.nik;

  const nextEmail =
    payload.email !== undefined
      ? payload.email?.trim()
        ? normalizeEmail(payload.email)
        : null
      : existingUser.email;

  const nextNoHp =
    payload.noHp !== undefined
      ? payload.noHp?.trim()
        ? normalizeToE164(payload.noHp.trim())
        : null
      : existingUser.noHp;

  const nextWargaId =
    payload.wargaId !== undefined
      ? payload.wargaId?.trim() || null
      : existingUser.wargaId;

  const nextPasswordHash =
    payload.passwordHash !== undefined
      ? payload.passwordHash?.trim() || null
      : undefined;

  const nextStatus = payload.status ?? existingUser.status;

  if (nextWargaId && hasUnsafeCharacters(nextWargaId)) {
    throw new Error("INVALID_WARGA_ID");
  }

  // Minimal harus tetap ada salah satu identitas login (NIK/TELP/EMAIL)
  if (!nextNik && !nextEmail && !nextNoHp) {
    throw new Error("IDENTIFIER_REQUIRED");
  }

  // Cek duplikat NIK jika berubah
  if (nextNik && nextNik !== existingUser.nik) {
    const duplicateNik = await prisma.user.findFirst({
      where: {
        nik: nextNik,
        NOT: { id: userId },
      },
      select: { id: true },
    });
    if (duplicateNik) throw new Error("NIK_ALREADY_EXISTS");
  }

  // Cek duplikat Email jika berubah
  if (nextEmail && nextEmail !== existingUser.email) {
    const duplicateEmail = await prisma.user.findFirst({
      where: {
        email: nextEmail,
        NOT: { id: userId },
      },
      select: { id: true },
    });
    if (duplicateEmail) throw new Error("EMAIL_ALREADY_EXISTS");
  }

  // Cek duplikat No. HP jika berubah
  if (nextNoHp && nextNoHp !== existingUser.noHp) {
    const duplicatePhone = await prisma.user.findFirst({
      where: {
        noHp: nextNoHp,
        NOT: { id: userId },
      },
      select: { id: true },
    });
    if (duplicatePhone) throw new Error("PHONE_ALREADY_EXISTS");
  }

  // Cek apakah wargaId valid dan belum terhubung ke user lain
  if (nextWargaId && nextWargaId !== existingUser.wargaId) {
    const wargaExists = await prisma.warga.findUnique({
      where: { id: nextWargaId },
      select: { id: true },
    });
    if (!wargaExists) throw new Error("WARGA_NOT_FOUND");

    const duplicateWarga = await prisma.user.findFirst({
      where: {
        wargaId: nextWargaId,
        NOT: { id: userId },
      },
      select: { id: true },
    });
    if (duplicateWarga) throw new Error("WARGA_ALREADY_HAS_ACCOUNT");
  }

  return await prisma.user.update({
    where: { id: userId },
    data: {
      ...(payload.nik !== undefined ? { nik: nextNik } : {}),
      ...(payload.email !== undefined ? { email: nextEmail } : {}),
      ...(payload.noHp !== undefined ? { noHp: nextNoHp } : {}),
      ...(payload.wargaId !== undefined ? { wargaId: nextWargaId } : {}),
      ...(nextPasswordHash !== undefined ? { passwordHash: nextPasswordHash } : {}),
      ...(payload.status !== undefined ? { status: nextStatus } : {}),
      ...(payload.emailVerifiedAt !== undefined
        ? { emailVerifiedAt: payload.emailVerifiedAt }
        : {}),
    },
    select: {
      id: true,
      nik: true,
      email: true,
      noHp: true,
      wargaId: true,
      status: true,
      emailVerifiedAt: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}