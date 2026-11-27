import { StatusUser } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";

/** Data dropdown untuk modal assign/edit. */
export async function retrieveUserRoleOptions() {
  const [users, roles, rws, rts] = await Promise.all([
    prisma.user.findMany({
      where: { deletedAt: null, status: StatusUser.AKTIF },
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
      select: { id: true, kode: true, nama: true },
      orderBy: { kode: "asc" },
    }),
    prisma.rt.findMany({
      select: { id: true, nomor: true, nama: true, rwId: true },
      orderBy: [{ rwId: "asc" }, { nomor: "asc" }],
    }),
  ]);

  return {
    // NIK sengaja tidak dikirim ke dropdown (masking data sensitif, PRD KP-11).
    users: users.map(({ warga, ...u }) => ({
      ...u,
      nik: null,
      namaLengkap: warga?.namaLengkap ?? null,
    })),
    roles,
    rws,
    rts,
  };
}