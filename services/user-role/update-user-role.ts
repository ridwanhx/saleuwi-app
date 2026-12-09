import prisma from "@/lib/prisma";
import { hasOverlap, hasPositionOverlap, normalizeDate, normalizeUuid, resolveScopeIds, SERIALIZABLE, SINGLE_HOLDER_ROLES, USER_ROLE_SELECT } from "./_lib";
import { LevelScope } from "@/app/generated/prisma/enums";

export async function updateUserRole(
  userRoleId: string,
  payload: {
    rwId?: string | null;
    rtId?: string | null;
    berlakuMulai?: Date | string;
    berlakuSampai?: Date | string | null;
    isAktif?: boolean;
  }
) {
  const id = normalizeUuid(userRoleId, "INVALID_USER_ROLE_ID");

  const existing = await prisma.userRole.findUnique({
    where: { id },
    select: {
      userId: true,
      roleId: true,
      rwId: true,
      rtId: true,
      berlakuMulai: true,
      berlakuSampai: true,
      isAktif: true,
      role: { select: { kode: true, levelScope: true } },
    },
  });
  if (!existing) throw new Error("USER_ROLE_NOT_FOUND");

  const berlakuMulai = payload.berlakuMulai
    ? normalizeDate(payload.berlakuMulai, "INVALID_BERLAKU_MULAI")
    : existing.berlakuMulai;

  const berlakuSampai =
    payload.berlakuSampai === undefined
      ? existing.berlakuSampai
      : payload.berlakuSampai === null || payload.berlakuSampai === ""
        ? null
        : normalizeDate(payload.berlakuSampai, "INVALID_BERLAKU_SAMPAI");

  if (berlakuSampai && berlakuSampai < berlakuMulai) {
    throw new Error("INVALID_DATE_RANGE");
  }

  // Jika hanya salah satu dari pasangan RW/RT yang diubah, nilai lama pasangannya
  // dibuang agar tidak memicu RT_DOES_NOT_BELONG_TO_RW palsu.
  const isRtScope = existing.role.levelScope === LevelScope.RT;
  const nextRwId =
    payload.rwId !== undefined
      ? payload.rwId
      : isRtScope && payload.rtId !== undefined
        ? null
        : existing.rwId;
  const nextRtId =
    payload.rtId !== undefined
      ? payload.rtId
      : !isRtScope && payload.rwId !== undefined
        ? null
        : existing.rtId;

  const { rwId, rtId } = await resolveScopeIds({
    levelScope: existing.role.levelScope,
    rwId: nextRwId,
    rtId: nextRtId,
  });

  const isAktif = payload.isAktif ?? existing.isAktif;

  return prisma.$transaction(async (tx) => {
    if (isAktif) {
      if (
        await hasOverlap(
          tx,
          { userId: existing.userId, roleId: existing.roleId, rwId, rtId },
          berlakuMulai,
          berlakuSampai,
          id
        )
      ) {
        throw new Error("USER_ROLE_OVERLAP");
      }

      if (
        SINGLE_HOLDER_ROLES.has(existing.role.kode ?? "") &&
        (await hasPositionOverlap(
          tx,
          { roleId: existing.roleId, rwId, rtId },
          berlakuMulai,
          berlakuSampai,
          id
        ))
      ) {
        throw new Error("POSITION_ALREADY_OCCUPIED");
      }
    }

    return tx.userRole.update({
      where: { id },
      data: { rwId, rtId, berlakuMulai, berlakuSampai, isAktif },
      select: USER_ROLE_SELECT,
    });
  }, SERIALIZABLE);
}