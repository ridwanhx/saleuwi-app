import { LevelScope, Prisma, StatusUser } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";

export const USER_ROLE_SELECT = {
  id: true,
  userId: true,
  roleId: true,
  rwId: true,
  rtId: true,
  berlakuMulai: true,
  berlakuSampai: true,
  isAktif: true,
  createdAt: true,
  updatedAt: true,
  role: { select: { id: true, kode: true, nama: true, levelScope: true } },
  rw: { select: { id: true, kode: true, nama: true } },
  rt: { select: { id: true, nomor: true, nama: true, rwId: true } },
} satisfies Prisma.UserRoleSelect;

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const SERIALIZABLE = {
  isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
};

export function normalizeUuid(rawId: string, errorCode: string): string {
  const cleaned = rawId.trim();
  if (!UUID_REGEX.test(cleaned)) throw new Error(errorCode);
  return cleaned;
}

export function normalizeOptionalUuid(
  rawId: string | null | undefined,
  errorCode: string
): string | null {
  const cleaned = rawId?.trim();
  return cleaned ? normalizeUuid(cleaned, errorCode) : null;
}

export function normalizeDate(rawDate: Date | string, errorCode: string): Date {
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) throw new Error(errorCode);
  return date;
}

export function activeDuring(start: Date) {
  return { OR: [{ berlakuSampai: null }, { berlakuSampai: { gte: start } }] };
}

/** Cek tumpang tindih periode (inklusif) langsung di DB. */
export async function hasOverlap(
  tx: Prisma.TransactionClient,
  scope: { userId: string; roleId: number; rwId: string | null; rtId: string | null },
  start: Date,
  end: Date | null,
  excludeId?: string
): Promise<boolean> {
  const found = await tx.userRole.findFirst({
    where: {
      ...scope,
      isAktif: true,
      ...(excludeId && { NOT: { id: excludeId } }),
      ...(end && { berlakuMulai: { lte: end } }),
      ...activeDuring(start),
    },
    select: { id: true },
  });
  return found !== null;
}

export async function resolveScopeIds(params: {
  levelScope: LevelScope;
  rwId?: string | null;
  rtId?: string | null;
}): Promise<{ rwId: string | null; rtId: string | null }> {
  const rwId = normalizeOptionalUuid(params.rwId, "INVALID_RW_ID");
  const rtId = normalizeOptionalUuid(params.rtId, "INVALID_RT_ID");

  if (params.levelScope === LevelScope.RW) {
    if (!rwId) throw new Error("RW_ID_REQUIRED_FOR_RW_SCOPE");

    const rw = await prisma.rw.findUnique({ where: { id: rwId }, select: { id: true } });
    if (!rw) throw new Error("RW_NOT_FOUND");

    // Scope RW (Ketua RW, Sekretaris, Bendahara) selalu berlaku untuk seluruh RW (rtId = null)
    return { rwId: rw.id, rtId: null };
  }

  if (params.levelScope === LevelScope.RT) {
    if (!rtId) throw new Error("RT_ID_REQUIRED_FOR_RT_SCOPE");

    const rt = await prisma.rt.findUnique({
      where: { id: rtId },
      select: { id: true, rwId: true },
    });
    if (!rt) throw new Error("RT_NOT_FOUND");
    if (rwId && rwId !== rt.rwId) throw new Error("RT_DOES_NOT_BELONG_TO_RW");

    // rwId diturunkan dari RT agar konsisten dengan struktur wilayah
    return { rwId: rt.rwId, rtId: rt.id };
  }

  // LevelScope.SELF: tidak punya scope wilayah.
  return { rwId: null, rtId: null };
}

export const SINGLE_HOLDER_ROLES = new Set([
  "KETUA_RW",
  "KETUA_RT",
  "BENDAHARA",
  "SEKRETARIS",
]);

export async function hasPositionOverlap(
  tx: Prisma.TransactionClient,
  scope: { roleId: number; rwId: string | null; rtId: string | null },
  start: Date,
  end: Date | null,
  excludeId?: string
): Promise<boolean> {
  const found = await tx.userRole.findFirst({
    where: {
      roleId: scope.roleId,
      rwId: scope.rwId,
      rtId: scope.rtId,
      isAktif: true,
      ...(excludeId && { NOT: { id: excludeId } }),
      ...(end && { berlakuMulai: { lte: end } }),
      ...activeDuring(start),
    },
    select: { id: true },
  });
  return Boolean(found);
}

export async function assertNotLastActiveSuperadmin(
  tx: Prisma.TransactionClient,
  excludeUserRoleId: string
) {
  const today = normalizeDate(
    new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }),
    "INVALID_DATE_RANGE"
  );

  const remainingActiveSuperadmins = await tx.userRole.count({
    where: {
      id: { not: excludeUserRoleId },
      isAktif: true,
      berlakuMulai: { lte: today },
      OR: [{ berlakuSampai: null }, { berlakuSampai: { gte: today } }],
      role: {
        OR: [{ kode: "SUPERADMIN" }, { levelScope: LevelScope.GLOBAL }],
      },
      user: {
        deletedAt: null,
        status: StatusUser.AKTIF,
      },
    },
  });

  if (remainingActiveSuperadmins === 0) {
    throw new Error("CANNOT_REVOKE_LAST_SUPERADMIN");
  }
}