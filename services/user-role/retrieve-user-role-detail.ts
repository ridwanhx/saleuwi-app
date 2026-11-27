import prisma from "@/lib/prisma";
import { normalizeUuid, USER_ROLE_SELECT } from "./_lib";
import { retrieveUserRoles } from "./retrieve-user-role";

export async function retrieveUserRoleDetail(userRoleId: string) {
  const id = normalizeUuid(userRoleId, "INVALID_USER_ROLE_ID");

  const record = await prisma.userRole.findUnique({
    where: { id },
    select: {
      ...USER_ROLE_SELECT,
      user: {
        select: {
          id: true,
          nik: true,
          email: true,
          noHp: true,
          warga: { select: { namaLengkap: true } },
        },
      },
    },
  });
  if (!record) return null;

  return { record, riwayat: await retrieveUserRoles(record.userId) };
}