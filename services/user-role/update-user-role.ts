import { LevelScope } from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import {
  assertNotLastActiveSuperadmin,
  hasOverlap,
  hasPositionOverlap,
  normalizeDate,
  normalizeUuid,
  resolveScopeIds,
  SERIALIZABLE,
  SINGLE_HOLDER_ROLES,
  USER_ROLE_SELECT,
} from "./_lib";

export async function updateUserRole(
  userRoleId: string,
  payload: {
    rwId?: string | null;
    rtId?: string | null;
    berlakuMulai?: Date | string;
    berlakuSampai?: Date | string | null;
    isAktif?: boolean;
  },
  auditContext?: AuditContext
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

    const today = normalizeDate(
      new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }),
      "INVALID_DATE_RANGE"
    );

    const isTargetSuperadmin =
      existing.role.kode === "SUPERADMIN" ||
      existing.role.levelScope === LevelScope.GLOBAL;

    const remainsActiveToday =
      isAktif &&
      berlakuMulai <= today &&
      (berlakuSampai === null || berlakuSampai >= today);

    if (isTargetSuperadmin && !remainsActiveToday) {
      await assertNotLastActiveSuperadmin(tx, id);
    }

    const updated = await tx.userRole.update({
      where: { id },
      data: { rwId, rtId, berlakuMulai, berlakuSampai, isAktif },
      select: USER_ROLE_SELECT,
    });

    const logRwId =
      rwId ??
      (rtId
        ? (await tx.rt.findUnique({ where: { id: rtId }, select: { rwId: true } }))?.rwId ?? null
        : null);

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: logRwId,
      rtId,
      aksi: "USER_ROLE_UPDATED",
      entitas: "user_roles",
      entitasId: updated.id,
      ringkasan: `Memperbarui penugasan role ${existing.role.kode ?? existing.roleId}`,
      dataLama: {
        rwId: existing.rwId,
        rtId: existing.rtId,
        berlakuMulai: existing.berlakuMulai.toISOString(),
        berlakuSampai: existing.berlakuSampai?.toISOString() ?? null,
        isAktif: existing.isAktif,
      },
      dataBaru: {
        rwId,
        rtId,
        berlakuMulai: berlakuMulai.toISOString(),
        berlakuSampai: berlakuSampai?.toISOString() ?? null,
        isAktif,
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return updated;
  }, SERIALIZABLE);
}