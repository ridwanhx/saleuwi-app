import { StatusUser } from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import {
  activeDuring,
  hasOverlap,
  hasPositionOverlap,
  normalizeDate,
  normalizeUuid,
  resolveScopeIds,
  SERIALIZABLE,
  SINGLE_HOLDER_ROLES,
  USER_ROLE_SELECT,
} from "./_lib";

export async function assignUserRole(
  payload: {
    userId: string;
    roleId: number;
    rwId?: string | null;
    rtId?: string | null;
    berlakuMulai?: Date | string;
    berlakuSampai?: Date | string | null;
    deactivatePreviousSameRole?: boolean;
  },
  auditContext?: AuditContext
) {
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
    select: { id: true, kode: true, levelScope: true },
  });
  if (!role) throw new Error("ROLE_NOT_FOUND");

  const { rwId, rtId } = await resolveScopeIds({
    levelScope: role.levelScope,
    rwId: payload.rwId,
    rtId: payload.rtId,
  });
  const scope = { userId, roleId: role.id, rwId, rtId };

  return prisma.$transaction(async (tx) => {
    const isSingleHolder = SINGLE_HOLDER_ROLES.has(role.kode ?? "");

    if (payload.deactivatePreviousSameRole) {
      await tx.userRole.updateMany({
        where: {
          ...(isSingleHolder ? { roleId: role.id, rwId, rtId } : scope),
          isAktif: true,
          berlakuMulai: { lte: berlakuMulai },
          ...activeDuring(berlakuMulai),
        },
        data: { isAktif: false },
      });
    }

    if (await hasOverlap(tx, scope, berlakuMulai, berlakuSampai)) {
      throw new Error("USER_ROLE_OVERLAP");
    }

    if (
      isSingleHolder &&
      (await hasPositionOverlap(tx, { roleId: role.id, rwId, rtId }, berlakuMulai, berlakuSampai))
    ) {
      throw new Error("POSITION_ALREADY_OCCUPIED");
    }

    const created = await tx.userRole.create({
      data: { ...scope, berlakuMulai, berlakuSampai, isAktif: true },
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
      aksi: "USER_ROLE_ASSIGNED",
      entitas: "user_roles",
      entitasId: created.id,
      ringkasan: `Menugaskan role ${role.kode ?? role.id} ke user`,
      dataBaru: {
        userId,
        roleId: role.id,
        roleKode: role.kode ?? null,
        rwId,
        rtId,
        berlakuMulai: berlakuMulai.toISOString(),
        berlakuSampai: berlakuSampai?.toISOString() ?? null,
        deactivatePreviousSameRole: Boolean(payload.deactivatePreviousSameRole),
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return created;
  }, SERIALIZABLE);
}