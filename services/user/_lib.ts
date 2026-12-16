import { Prisma } from "@/app/generated/prisma/client";
import { LevelScope, StatusUser } from "@/app/generated/prisma/enums";
import { TargetScope } from "@/lib/authorize";
import prisma from "@/lib/prisma";

export const NIK_REGEX = /^\d{16}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const HAS_HTML_OR_CONTROL_REGEX = /[<>]|[\x00-\x1F\x7F]/;

export function hasUnsafeCharacters(value: string): boolean {
  return HAS_HTML_OR_CONTROL_REGEX.test(value);
}

export function normalizeToE164(phone: string): string {
  if (hasUnsafeCharacters(phone)) {
    throw new Error("INVALID_PHONE_FORMAT");
  }

  let cleaned = phone.replace(/[\s\-()]/g, "");

  if (cleaned.startsWith("0")) {
    cleaned = "+62" + cleaned.slice(1);
  } else if (cleaned.startsWith("62")) {
    cleaned = "+" + cleaned;
  }

  const e164Regex = /^\+[1-9]\d{6,14}$/;
  if (!e164Regex.test(cleaned)) {
    throw new Error("INVALID_PHONE_FORMAT");
  }

  return cleaned;
}

export function normalizeNik(rawNik: string): string {
  const cleaned = rawNik.trim();
  if (!NIK_REGEX.test(cleaned)) {
    throw new Error("INVALID_NIK_FORMAT");
  }
  return cleaned;
}

export function normalizeEmail(rawEmail: string): string {
  const cleaned = rawEmail.trim().toLowerCase();
  if (hasUnsafeCharacters(cleaned) || !EMAIL_REGEX.test(cleaned)) {
    throw new Error("INVALID_EMAIL_FORMAT");
  }
  return cleaned;
}

export async function getUserTargetScopes(userId: string): Promise<TargetScope[] | null> {
  const target = await prisma.user.findUnique({
    where: { id: userId.trim() },
    select: {
      id: true,
      warga: {
        select: {
          id: true,
          kkId: true,
          kartuKeluarga: {
            select: { rtId: true, rt: { select: { rwId: true } } },
          },
        },
      },
      userRoles: {
        where: { isAktif: true },
        select: {
          rwId: true,
          rtId: true,
          rt: { select: { rwId: true } },
        },
      },
    },
  });

  if (!target) return null;

  const scopes: TargetScope[] = [];
  if (target.warga) {
    scopes.push({
      rwId: target.warga.kartuKeluarga.rt.rwId,
      rtId: target.warga.kartuKeluarga.rtId,
      kkId: target.warga.kkId,
      wargaId: target.warga.id,
    });
  }
  for (const ur of target.userRoles) {
    scopes.push({
      rwId: ur.rwId ?? ur.rt?.rwId ?? null,
      rtId: ur.rtId ?? null,
    });
  }
  return scopes;
}

function getJakartaTodayDate(): Date {
  const iso = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  return new Date(`${iso}T00:00:00.000Z`);
}

function activeSuperadminRoleWhere(today: Date): Prisma.UserRoleWhereInput {
  return {
    isAktif: true,
    berlakuMulai: { lte: today },
    OR: [{ berlakuSampai: null }, { berlakuSampai: { gte: today } }],
    role: {
      OR: [{ kode: "SUPERADMIN" }, { levelScope: LevelScope.GLOBAL }],
    },
  };
}

export async function isUserActiveSuperadmin(userId: string): Promise<boolean> {
  const today = getJakartaTodayDate();
  const count = await prisma.userRole.count({
    where: {
      userId,
      ...activeSuperadminRoleWhere(today),
    },
  });
  return count > 0;
}

export async function assertUserNotLastActiveSuperadmin(
  tx: Prisma.TransactionClient,
  targetUserId: string
) {
  const today = getJakartaTodayDate();
  const roleFilter = activeSuperadminRoleWhere(today);

  const isTargetSuperadmin = await tx.userRole.count({
    where: { userId: targetUserId, ...roleFilter },
  });
  if (isTargetSuperadmin === 0) return;

  const remainingSuperadminUsers = await tx.user.count({
    where: {
      id: { not: targetUserId },
      deletedAt: null,
      status: StatusUser.AKTIF,
      userRoles: { some: roleFilter },
    },
  });

  if (remainingSuperadminUsers === 0) {
    throw new Error("CANNOT_DEACTIVATE_LAST_SUPERADMIN");
  }
}