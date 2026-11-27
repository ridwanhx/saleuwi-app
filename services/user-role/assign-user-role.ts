import prisma from "@/lib/prisma";
import { activeDuring, hasOverlap, normalizeDate, normalizeUuid, resolveScopeIds, SERIALIZABLE, USER_ROLE_SELECT } from "./_lib";
import { StatusUser } from "@/app/generated/prisma/enums";

export async function assignUserRole(payload: {
  userId: string;
  roleId: number;
  rwId?: string | null;
  rtId?: string | null;
  berlakuMulai?: Date | string;
  berlakuSampai?: Date | string | null;
  deactivatePreviousSameRole?: boolean;
}) {
  const userId = normalizeUuid(payload.userId, "INVALID_USER_ID");

  if (!Number.isInteger(payload.roleId) || payload.roleId <= 0) {
    throw new Error("INVALID_ROLE_ID");
  }

  const berlakuMulai = payload.berlakuMulai
    ? normalizeDate(payload.berlakuMulai, "INVALID_BERLAKU_MULAI")
    : new Date();

  const berlakuSampai = payload.berlakuSampai
    ? normalizeDate(payload.berlakuSampai, "INVALID_BERLAKU_SAMPAI")
    : null;

  if (berlakuSampai && berlakuSampai < berlakuMulai) {
    throw new Error("INVALID_DATE_RANGE");
  }

  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: { status: true },
  });
  if (!user) throw new Error("USER_NOT_FOUND");
  if (user.status !== StatusUser.AKTIF) throw new Error("USER_NOT_ACTIVE");

  const role = await prisma.role.findUnique({
    where: { id: payload.roleId },
    select: { id: true, levelScope: true },
  });
  if (!role) throw new Error("ROLE_NOT_FOUND");

  const { rwId, rtId } = await resolveScopeIds({
    levelScope: role.levelScope,
    rwId: payload.rwId,
    rtId: payload.rtId,
  });
  const scope = { userId, roleId: role.id, rwId, rtId };

  return prisma.$transaction(async (tx) => {
    if (payload.deactivatePreviousSameRole) {
      // Hanya role yang periodenya masih berjalan pada saat berlakuMulai;
      // role dengan berlakuSampai lebih awal tidak boleh diperpanjang.
      await tx.userRole.updateMany({
        where: {
          ...scope,
          isAktif: true,
          berlakuMulai: { lte: berlakuMulai },
          ...activeDuring(berlakuMulai),
        },
        data: { isAktif: false, berlakuSampai: berlakuMulai },
      });
    }

    if (await hasOverlap(tx, scope, berlakuMulai, berlakuSampai)) {
      throw new Error("USER_ROLE_OVERLAP");
    }

    return tx.userRole.create({
      data: { ...scope, berlakuMulai, berlakuSampai, isAktif: true },
      select: USER_ROLE_SELECT,
    });
  }, SERIALIZABLE);
}