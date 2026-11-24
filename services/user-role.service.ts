import prisma from "@/lib/prisma";
import { LevelScope, StatusUser } from "@/app/generated/prisma/client";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function normalizeUuid(rawId: string, errorCode: string): string {
  const cleaned = rawId.trim();
  if (!cleaned || !UUID_REGEX.test(cleaned)) {
    throw new Error(errorCode);
  }
  return cleaned;
}

function normalizeOptionalUuid(
  rawId: string | null | undefined,
  errorCode: string
): string | null {
  if (rawId === undefined || rawId === null) {
    return null;
  }
  const cleaned = rawId.trim();
  if (!cleaned) {
    return null;
  }
  if (!UUID_REGEX.test(cleaned)) {
    throw new Error(errorCode);
  }
  return cleaned;
}

function normalizeDate(
  rawDate: Date | string,
  errorCode: string
): Date {
  const date = rawDate instanceof Date ? rawDate : new Date(rawDate);
  if (Number.isNaN(date.getTime())) {
    throw new Error(errorCode);
  }
  return date;
}

function isDateRangeOverlap(params: {
  startA: Date;
  endA: Date | null;
  startB: Date;
  endB: Date | null;
}): boolean {
  const { startA, endA, startB, endB } = params;
  const aEndsAfterBStarts = endA === null || endA >= startB;
  const bEndsAfterAStarts = endB === null || endB >= startA;
  return aEndsAfterBStarts && bEndsAfterAStarts;
}

async function resolveScopeIds(params: {
  levelScope: LevelScope;
  rwId?: string | null;
  rtId?: string | null;
}): Promise<{ rwId: string | null; rtId: string | null }> {
  const rawRwId = normalizeOptionalUuid(params.rwId, "INVALID_RW_ID");
  const rawRtId = normalizeOptionalUuid(params.rtId, "INVALID_RT_ID");

  if (params.levelScope === LevelScope.RW) {
    if (!rawRwId) {
      throw new Error("RW_ID_REQUIRED_FOR_RW_SCOPE");
    }

    const rw = await prisma.rw.findUnique({
      where: { id: rawRwId },
      select: { id: true },
    });
    if (!rw) {
      throw new Error("RW_NOT_FOUND");
    }

    // Jika rtId juga dikirim pada scope RW, pastikan RT tersebut milik RW yang sama
    if (rawRtId) {
      const rt = await prisma.rt.findUnique({
        where: { id: rawRtId },
        select: { id: true, rwId: true },
      });
      if (!rt) {
        throw new Error("RT_NOT_FOUND");
      }
      if (rt.rwId !== rw.id) {
        throw new Error("RT_DOES_NOT_BELONG_TO_RW");
      }
    }

    return {
      rwId: rw.id,
      rtId: rawRtId,
    };
  }

  if (params.levelScope === LevelScope.RT) {
    if (!rawRtId) {
      throw new Error("RT_ID_REQUIRED_FOR_RT_SCOPE");
    }

    const rt = await prisma.rt.findUnique({
      where: { id: rawRtId },
      select: { id: true, rwId: true },
    });
    if (!rt) {
      throw new Error("RT_NOT_FOUND");
    }

    if (rawRwId && rawRwId !== rt.rwId) {
      throw new Error("RT_DOES_NOT_BELONG_TO_RW");
    }

    // Isi otomatis rwId dari RT agar konsisten dengan struktur wilayah
    return {
      rwId: rt.rwId,
      rtId: rt.id,
    };
  }

  // LevelScope.SELF: tidak mensyaratkan scope wilayah kepengurusan
  return {
    rwId: rawRwId,
    rtId: rawRtId,
  };
}

export async function retrieveUserRoles(
  userId: string,
  options?: {
    onlyActive?: boolean;
    asOfDate?: Date;
  }
) {
  const validUserId = normalizeUuid(userId, "INVALID_USER_ID");
  const onlyActive = options?.onlyActive ?? false;
  const referenceDate = options?.asOfDate ?? new Date();

  const roles = await prisma.userRole.findMany({
    where: {
      userId: validUserId,
      ...(onlyActive
        ? {
            isAktif: true,
            berlakuMulai: { lte: referenceDate },
            OR: [{ berlakuSampai: null }, { berlakuSampai: { gte: referenceDate } }],
          }
        : {}),
    },
    select: {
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
      role: {
        select: {
          id: true,
          kode: true,
          nama: true,
          levelScope: true,
        },
      },
      rw: {
        select: {
          id: true,
          kode: true,
          nama: true,
        },
      },
      rt: {
        select: {
          id: true,
          nomor: true,
          nama: true,
          rwId: true,
        },
      },
    },
    orderBy: [{ isAktif: "desc" }, { berlakuMulai: "desc" }],
  });

  return roles;
}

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

  const berlakuSampai =
    payload.berlakuSampai !== undefined && payload.berlakuSampai !== null
      ? normalizeDate(payload.berlakuSampai, "INVALID_BERLAKU_SAMPAI")
      : null;

  if (berlakuSampai && berlakuSampai < berlakuMulai) {
    throw new Error("INVALID_DATE_RANGE");
  }

  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      deletedAt: null,
    },
    select: {
      id: true,
      status: true,
    },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  if (user.status !== StatusUser.AKTIF) {
    throw new Error("USER_NOT_ACTIVE");
  }

  const role = await prisma.role.findUnique({
    where: { id: payload.roleId },
    select: {
      id: true,
      kode: true,
      nama: true,
      levelScope: true,
    },
  });

  if (!role) {
    throw new Error("ROLE_NOT_FOUND");
  }

  const scope = await resolveScopeIds({
    levelScope: role.levelScope,
    rwId: payload.rwId,
    rtId: payload.rtId,
  });

  return await prisma.$transaction(async (tx) => {
    if (payload.deactivatePreviousSameRole) {
      await tx.userRole.updateMany({
        where: {
          userId,
          roleId: role.id,
          rwId: scope.rwId,
          rtId: scope.rtId,
          isAktif: true,
        },
        data: {
          isAktif: false,
          berlakuSampai: berlakuMulai,
        },
      });
    }

    const existingActiveRoles = await tx.userRole.findMany({
      where: {
        userId,
        roleId: role.id,
        rwId: scope.rwId,
        rtId: scope.rtId,
        isAktif: true,
      },
      select: {
        id: true,
        berlakuMulai: true,
        berlakuSampai: true,
      },
    });

    const hasOverlap = existingActiveRoles.some((item) =>
      isDateRangeOverlap({
        startA: berlakuMulai,
        endA: berlakuSampai,
        startB: item.berlakuMulai,
        endB: item.berlakuSampai,
      })
    );

    if (hasOverlap) {
      throw new Error("USER_ROLE_OVERLAP");
    }

    return await tx.userRole.create({
      data: {
        userId,
        roleId: role.id,
        rwId: scope.rwId,
        rtId: scope.rtId,
        berlakuMulai,
        berlakuSampai,
        isAktif: true,
      },
      select: {
        id: true,
        userId: true,
        roleId: true,
        rwId: true,
        rtId: true,
        berlakuMulai: true,
        berlakuSampai: true,
        isAktif: true,
        createdAt: true,
        role: {
          select: {
            id: true,
            kode: true,
            nama: true,
            levelScope: true,
          },
        },
        rw: {
          select: {
            id: true,
            kode: true,
            nama: true,
          },
        },
        rt: {
          select: {
            id: true,
            nomor: true,
            nama: true,
          },
        },
      },
    });
  });
}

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
      id: true,
      userId: true,
      roleId: true,
      rwId: true,
      rtId: true,
      berlakuMulai: true,
      berlakuSampai: true,
      isAktif: true,
      role: {
        select: {
          levelScope: true,
        },
      },
    },
  });

  if (!existing) {
    throw new Error("USER_ROLE_NOT_FOUND");
  }

  const nextBerlakuMulai =
    payload.berlakuMulai !== undefined
      ? normalizeDate(payload.berlakuMulai, "INVALID_BERLAKU_MULAI")
      : existing.berlakuMulai;

  const nextBerlakuSampai =
    payload.berlakuSampai !== undefined
      ? payload.berlakuSampai === null
        ? null
        : normalizeDate(payload.berlakuSampai, "INVALID_BERLAKU_SAMPAI")
      : existing.berlakuSampai;

  if (nextBerlakuSampai && nextBerlakuSampai < nextBerlakuMulai) {
    throw new Error("INVALID_DATE_RANGE");
  }

  const nextRwId = payload.rwId !== undefined ? payload.rwId : existing.rwId;
  const nextRtId = payload.rtId !== undefined ? payload.rtId : existing.rtId;

  const scope = await resolveScopeIds({
    levelScope: existing.role.levelScope,
    rwId: nextRwId,
    rtId: nextRtId,
  });

  const nextIsAktif = payload.isAktif ?? existing.isAktif;

  if (nextIsAktif) {
    const activeRoles = await prisma.userRole.findMany({
      where: {
        userId: existing.userId,
        roleId: existing.roleId,
        rwId: scope.rwId,
        rtId: scope.rtId,
        isAktif: true,
        NOT: { id: existing.id },
      },
      select: {
        id: true,
        berlakuMulai: true,
        berlakuSampai: true,
      },
    });

    const hasOverlap = activeRoles.some((item) =>
      isDateRangeOverlap({
        startA: nextBerlakuMulai,
        endA: nextBerlakuSampai,
        startB: item.berlakuMulai,
        endB: item.berlakuSampai,
      })
    );

    if (hasOverlap) {
      throw new Error("USER_ROLE_OVERLAP");
    }
  }

  return await prisma.userRole.update({
    where: { id },
    data: {
      rwId: scope.rwId,
      rtId: scope.rtId,
      berlakuMulai: nextBerlakuMulai,
      berlakuSampai: nextBerlakuSampai,
      isAktif: nextIsAktif,
    },
    select: {
      id: true,
      userId: true,
      roleId: true,
      rwId: true,
      rtId: true,
      berlakuMulai: true,
      berlakuSampai: true,
      isAktif: true,
      updatedAt: true,
      role: {
        select: {
          id: true,
          kode: true,
          nama: true,
          levelScope: true,
        },
      },
      rw: {
        select: {
          id: true,
          kode: true,
          nama: true,
        },
      },
      rt: {
        select: {
          id: true,
          nomor: true,
          nama: true,
        },
      },
    },
  });
}

export async function revokeUserRole(
  userRoleId: string,
  options?: { berlakuSampai?: Date | string }
) {
  const id = normalizeUuid(userRoleId, "INVALID_USER_ROLE_ID");

  const existing = await prisma.userRole.findUnique({
    where: { id },
    select: {
      id: true,
      isAktif: true,
      berlakuMulai: true,
      berlakuSampai: true,
    },
  });

  if (!existing) {
    throw new Error("USER_ROLE_NOT_FOUND");
  }

  if (!existing.isAktif) {
    throw new Error("USER_ROLE_ALREADY_REVOKED");
  }

  const endDate = options?.berlakuSampai
    ? normalizeDate(options.berlakuSampai, "INVALID_BERLAKU_SAMPAI")
    : new Date();

  if (endDate < existing.berlakuMulai) {
    throw new Error("INVALID_DATE_RANGE");
  }

  return await prisma.userRole.update({
    where: { id },
    data: {
      isAktif: false,
      berlakuSampai: existing.berlakuSampai ?? endDate,
    },
    select: {
      id: true,
      userId: true,
      roleId: true,
      rwId: true,
      rtId: true,
      berlakuMulai: true,
      berlakuSampai: true,
      isAktif: true,
      updatedAt: true,
    },
  });
}