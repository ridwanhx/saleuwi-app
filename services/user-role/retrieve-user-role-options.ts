import { Prisma } from "@/app/generated/prisma/client";
import { StatusUser } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";

type RoleOptionsScope = { rwIds: string[]; rtIds: string[] };

/** Data dropdown untuk modal assign/edit. */
export async function retrieveUserRoleOptions(scope?: RoleOptionsScope) {
  const userWhere: Prisma.UserWhereInput = {
    deletedAt: null,
    status: StatusUser.AKTIF,
    ...(scope
      ? {
          OR: [
            ...(scope.rwIds.length > 0
              ? [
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
                  // User baru tanpa wargaId dan tanpa role aktif tetap bisa dipilih Ketua RW
                  {
                    AND: [
                      { wargaId: null },
                      { userRoles: { none: { isAktif: true } } },
                    ],
                  },
                ]
              : []),
            ...(scope.rtIds.length > 0
              ? [{ warga: { kartuKeluarga: { rtId: { in: scope.rtIds } } } }]
              : []),
          ],
        }
      : {}),
  };

  const rwWhere: Prisma.RwWhereInput = scope
    ? scope.rwIds.length > 0
      ? { id: { in: scope.rwIds } }
      : { id: "__none__" }
    : {};

  const rtWhere: Prisma.RtWhereInput = scope
    ? {
        OR: [
          ...(scope.rwIds.length > 0 ? [{ rwId: { in: scope.rwIds } }] : []),
          ...(scope.rtIds.length > 0 ? [{ id: { in: scope.rtIds } }] : []),
        ],
      }
    : {};

  const [users, roles, rws, rts] = await Promise.all([
    prisma.user.findMany({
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
      select: { id: true, kode: true, nama: true, levelScope: true },
      orderBy: { id: "asc" },
    }),
    prisma.rw.findMany({
      where: rwWhere,
      select: { id: true, kode: true, nama: true },
      orderBy: { kode: "asc" },
    }),
    prisma.rt.findMany({
      where: rtWhere,
      select: { id: true, nomor: true, nama: true, rwId: true },
      orderBy: [{ rwId: "asc" }, { nomor: "asc" }],
    }),
  ]);

  return {
    users,
    roles,
    rws,
    rts,
  };
}