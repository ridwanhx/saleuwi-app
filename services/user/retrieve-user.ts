import prisma from "@/lib/prisma";

export async function retrieveUsers(options?: { includeDeleted?: boolean }) {
  const includeDeleted = options?.includeDeleted ?? false;

  const users = await prisma.user.findMany({
    where: includeDeleted ? undefined : { deletedAt: null },
    select: {
      id: true,
      nik: true,
      email: true,
      noHp: true,
      wargaId: true,
      status: true,
      lastLoginAt: true,
      createdAt: true,
      deletedAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return users;
}