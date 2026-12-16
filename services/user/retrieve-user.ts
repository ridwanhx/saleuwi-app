import type { Prisma } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";

type ScopeFilter = {
  isGlobal?: boolean;
  rwIds: string[];
  rtIds: string[];
};

export async function retrieveUsers(options?: {
  includeDeleted?: boolean;
  scope?: ScopeFilter;
}) {
  const includeDeleted = options?.includeDeleted ?? false;
  const scope = options?.scope;

  const scopeOr: Prisma.UserWhereInput[] = [];
  if (scope && !scope.isGlobal) {
    if (scope.rwIds.length > 0) {
      scopeOr.push(
        { warga: { kartuKeluarga: { rt: { rwId: { in: scope.rwIds } } } } },
        {
          userRoles: {
            some: {
              isAktif: true,
              OR: [
                { rwId: { in: scope.rwIds } },
                { rt: { rwId: { in: scope.rwIds } } },
              ],
            },
          },
        },
        // User baru tanpa wargaId dan tanpa role aktif tetap terlihat oleh Ketua RW
        {
          AND: [
            { wargaId: null },
            { userRoles: { none: { isAktif: true } } },
          ],
        }
      );
    }
    if (scope.rtIds.length > 0) {
      scopeOr.push(
        { warga: { kartuKeluarga: { rtId: { in: scope.rtIds } } } },
        {
          userRoles: {
            some: {
              isAktif: true,
              rtId: { in: scope.rtIds },
            },
          },
        }
      );
    }
    if (scopeOr.length === 0) {
      return [];
    }
  }

  const where: Prisma.UserWhereInput = {
    ...(includeDeleted ? {} : { deletedAt: null }),
    ...(scopeOr.length > 0 ? { OR: scopeOr } : {}),
  };

  return prisma.user.findMany({
    where,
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
    orderBy: { createdAt: "desc" },
  });
}