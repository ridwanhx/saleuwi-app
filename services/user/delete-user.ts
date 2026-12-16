import { StatusUser } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { assertUserNotLastActiveSuperadmin } from "./_lib";

export async function softDeleteUser(id: string) {
  const userId = id.trim();
  if (!userId) {
    throw new Error("USER_ID_REQUIRED");
  }

  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      deletedAt: true,
    },
  });

  if (!existingUser) {
    throw new Error("USER_NOT_FOUND");
  }

  if (existingUser.deletedAt) {
    throw new Error("USER_ALREADY_DELETED");
  }

  const now = new Date();

  return await prisma.$transaction(async (tx) => {
    await assertUserNotLastActiveSuperadmin(tx, userId);

    await tx.userRole.updateMany({
      where: {
        userId,
        isAktif: true,
      },
      data: {
        isAktif: false,
      },
    });

    return await tx.user.update({
      where: { id: userId },
      data: {
        status: StatusUser.NONAKTIF,
        deletedAt: now,
      },
      select: {
        id: true,
        status: true,
        deletedAt: true,
        updatedAt: true,
      },
    });
  });
}

export async function restoreUser(id: string) {
  const userId = id.trim();
  if (!userId) {
    throw new Error("USER_ID_REQUIRED");
  }

  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      deletedAt: true,
    },
  });

  if (!existingUser) {
    throw new Error("USER_NOT_FOUND");
  }

  if (!existingUser.deletedAt) {
    throw new Error("USER_NOT_DELETED");
  }

  return await prisma.user.update({
    where: { id: userId },
    data: {
      deletedAt: null,
      status: StatusUser.AKTIF,
    },
    select: {
      id: true,
      nik: true,
      email: true,
      noHp: true,
      wargaId: true,
      status: true,
      deletedAt: true,
      updatedAt: true,
    },
  });
}