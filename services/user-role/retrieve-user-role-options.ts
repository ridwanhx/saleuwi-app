import { Prisma } from "@/app/generated/prisma/client";
import { StatusUser } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";

type RoleOptionsScope = { isGlobal?: boolean; rwIds: string[]; rtIds: string[] };

/** Data dropdown untuk modal assign/edit. */
export async function retrieveUserRoleOptions(scope?: RoleOptionsScope) {
  const effectiveScope = scope && !scope.isGlobal ? scope : undefined;

  const hasRwScope = (effectiveScope?.rwIds.length ?? 0) > 0;
  const hasRtScope = (effectiveScope?.rtIds.length ?? 0) > 0;
  const hasAnyScope = hasRwScope || hasRtScope;

  const userWhere: Prisma.UserWhereInput = {
    deletedAt: null,
    status: StatusUser.AKTIF,
    ...(effectiveScope && hasAnyScope
      ? {
          OR: [
            ...(hasRwScope
              ? [
                  { warga: { kartuKeluarga: { rt: { rwId: { in: effectiveScope.rwIds } } } } },
                  {
                    userRoles: {
                      some: {
                        isAktif: true,
                        OR: [
                          { rwId: { in: effectiveScope.rwIds } },
                          { rt: { rwId: { in: effectiveScope.rwIds } } },
                        ],
                      },
                    },
                  },
                  // User baru tanpa wargaId dan tanpa role aktif tetap bisa dipilih Ketua RW
                  {
                    AND: [
                      { wargaId: null },
                      { userRoles: { none: { isAktif: true } } },
                    ],
                  },
                ]
              : []),
            ...(hasRtScope
              ? [{ warga: { kartuKeluarga: { rtId: { in: effectiveScope.rtIds } } } }]
              : []),
          ],
        }
      : {}),
  };

  const rwWhere: Prisma.RwWhereInput = effectiveScope
    ? { id: { in: effectiveScope.rwIds } }
    : {};

  const rtWhere: Prisma.RtWhereInput =
    effectiveScope && hasAnyScope
      ? {
          OR: [
            ...(hasRwScope ? [{ rwId: { in: effectiveScope.rwIds } }] : []),
            ...(hasRtScope ? [{ id: { in: effectiveScope.rtIds } }] : []),
          ],
        }
      : {};

  const [users, roles, rws, rts] = await Promise.all([
    effectiveScope && !hasAnyScope
      ? Promise.resolve([])
      : prisma.user.findMany({
          where: userWhere,
          select: {
            id: true,
            email: true,
            noHp: true,
            warga: { select: { namaLengkap: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 200,
        }),
    prisma.role.findMany({
      where: effectiveScope ? { levelScope: { not: "GLOBAL" } } : {},
      select: { id: true, kode: true, nama: true, levelScope: true },
      orderBy: { id: "asc" },
    }),
    effectiveScope && !hasRwScope
      ? Promise.resolve([])
      : prisma.rw.findMany({
          where: rwWhere,
          select: { id: true, kode: true, nama: true },
          orderBy: { kode: "asc" },
        }),
    effectiveScope && !hasAnyScope
      ? Promise.resolve([])
      : prisma.rt.findMany({
          where: rtWhere,
          select: { id: true, nomor: true, nama: true, rwId: true },
          orderBy: [{ rwId: "asc" }, { nomor: "asc" }],
        }),
  ]);

  return { users, roles, rws, rts };
}