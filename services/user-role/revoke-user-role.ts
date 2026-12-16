import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { assertNotLastActiveSuperadmin, normalizeDate, normalizeUuid, USER_ROLE_SELECT } from "./_lib";
import { LevelScope } from "@/app/generated/prisma/enums";

export async function revokeUserRole(
  userRoleId: string,
  options?: { berlakuSampai?: Date | string },
  auditContext?: AuditContext
) {
  const id = normalizeUuid(userRoleId, "INVALID_USER_ROLE_ID");

  const existing = await prisma.userRole.findUnique({
    where: { id },
    select: {
      isAktif: true,
      berlakuMulai: true,
      berlakuSampai: true,
      roleId: true,
      rwId: true,
      rtId: true,
      rt: { select: { rwId: true } },
      role: { select: { kode: true, levelScope: true } },
    },
  });
  if (!existing) throw new Error("USER_ROLE_NOT_FOUND");
  if (!existing.isAktif) throw new Error("USER_ROLE_ALREADY_REVOKED");

  const endDate = options?.berlakuSampai
    ? normalizeDate(options.berlakuSampai, "INVALID_BERLAKU_SAMPAI")
    : new Date();

  if (endDate < existing.berlakuMulai) throw new Error("INVALID_DATE_RANGE");

  // Pencabutan memajukan tanggal akhir; tidak boleh memundurkan yang sudah lebih awal.
  const berlakuSampai =
    existing.berlakuSampai && existing.berlakuSampai < endDate
      ? existing.berlakuSampai
      : endDate;

  const logRwId = existing.rwId ?? existing.rt?.rwId ?? null;

  return prisma.$transaction(async (tx) => {
    const isTargetSuperadmin =
      existing.role.kode === "SUPERADMIN" ||
      existing.role.levelScope === LevelScope.GLOBAL;

    if (isTargetSuperadmin) {
      await assertNotLastActiveSuperadmin(tx, id);
    }
    const revoked = await tx.userRole.update({
      where: { id },
      data: { isAktif: false, berlakuSampai },
      select: USER_ROLE_SELECT,
    });

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: logRwId,
      rtId: existing.rtId,
      aksi: "USER_ROLE_REVOKED",
      entitas: "user_roles",
      entitasId: revoked.id,
      ringkasan: `Mencabut penugasan role ${existing.role.kode ?? existing.roleId}`,
      dataLama: {
        isAktif: existing.isAktif,
        berlakuSampai: existing.berlakuSampai?.toISOString() ?? null,
      },
      dataBaru: {
        isAktif: false,
        berlakuSampai: berlakuSampai.toISOString(),
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return revoked;
  });
}