import { StatusUser } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { assertUserNotLastActiveSuperadmin, hasUnsafeCharacters, normalizeEmail, normalizeNik, normalizeToE164 } from "./_lib";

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

  const isDeactivating =
    payload.status !== undefined && payload.status !== StatusUser.AKTIF;

  return prisma.$transaction(async (tx) => {
    if (isDeactivating) {
      await assertUserNotLastActiveSuperadmin(tx, userId);
    }

    return tx.user.update({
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
  });
}