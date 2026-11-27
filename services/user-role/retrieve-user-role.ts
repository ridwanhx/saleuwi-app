import prisma from "@/lib/prisma";
import { activeDuring, normalizeUuid, USER_ROLE_SELECT } from "./_lib";

export async function retrieveUserRoles(
  userId: string,
  options?: { onlyActive?: boolean; asOfDate?: Date }
) {
  const validUserId = normalizeUuid(userId, "INVALID_USER_ID");
  const referenceDate = options?.asOfDate ?? new Date();

  return prisma.userRole.findMany({
    where: {
      userId: validUserId,
      ...(options?.onlyActive && {
        isAktif: true,
        berlakuMulai: { lte: referenceDate },
        ...activeDuring(referenceDate),
      }),
    },
    select: USER_ROLE_SELECT,
    orderBy: [{ isAktif: "desc" }, { berlakuMulai: "desc" }],
  });
}