import prisma from "@/lib/prisma";
import { LevelScope, Prisma, StatusUser } from "@/app/generated/prisma/client";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Solusi permanen: exclusion constraint di DB.
const SERIALIZABLE = {
  isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
};

const USER_ROLE_SELECT = {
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

function normalizeUuid(rawId: string, errorCode: string): string {
  const cleaned = rawId.trim();
  if (!UUID_REGEX.test(cleaned)) throw new Error(errorCode);
  return cleaned;
}

function normalizeOptionalUuid(
  rawId: string | null | undefined,
  errorCode: string
): string | null {
  const cleaned = rawId?.trim();
  return cleaned ? normalizeUuid(cleaned, errorCode) : null;
}

function normalizeDate(rawDate: Date | string, errorCode: string): Date {
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) throw new Error(errorCode);
  return date;
}

function activeDuring(start: Date) {
  return { OR: [{ berlakuSampai: null }, { berlakuSampai: { gte: start } }] };
}

/** Cek tumpang tindih periode (inklusif) langsung di DB. */
async function hasOverlap(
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

async function resolveScopeIds(params: {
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

    if (rtId) {
      const rt = await prisma.rt.findUnique({
        where: { id: rtId },
        select: { rwId: true },
      });
      if (!rt) throw new Error("RT_NOT_FOUND");
      if (rt.rwId !== rw.id) throw new Error("RT_DOES_NOT_BELONG_TO_RW");
    }

    return { rwId: rw.id, rtId };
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

  // LevelScope.SELF: tidak punya scope wilayah. Nilai yang dikirim diabaikan
  // karena tidak divalidasi keberadaannya (akan memicu error FK di DB).
  return { rwId: null, rtId: null };
}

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
      role: { select: { levelScope: true } },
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
    if (
      isAktif &&
      (await hasOverlap(
        tx,
        { userId: existing.userId, roleId: existing.roleId, rwId, rtId },
        berlakuMulai,
        berlakuSampai,
        id
      ))
    ) {
      throw new Error("USER_ROLE_OVERLAP");
    }

    return tx.userRole.update({
      where: { id },
      data: { rwId, rtId, berlakuMulai, berlakuSampai, isAktif },
      select: USER_ROLE_SELECT,
    });
  }, SERIALIZABLE);
}

export async function revokeUserRole(
  userRoleId: string,
  options?: { berlakuSampai?: Date | string }
) {
  const id = normalizeUuid(userRoleId, "INVALID_USER_ROLE_ID");

  const existing = await prisma.userRole.findUnique({
    where: { id },
    select: { isAktif: true, berlakuMulai: true, berlakuSampai: true },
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

  return prisma.userRole.update({
    where: { id },
    data: { isAktif: false, berlakuSampai },
    select: USER_ROLE_SELECT,
  });
}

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

/** Data dropdown untuk modal assign/edit. */
export async function retrieveUserRoleOptions() {
  const [users, roles, rws, rts] = await Promise.all([
    // ponytail: 200 user terbaru, ganti dengan pencarian server-side bila user > 200.
    prisma.user.findMany({
      where: { deletedAt: null, status: StatusUser.AKTIF },
      select: {
        id: true,
        email: true,
        noHp: true,
        warga: { select: { namaLengkap: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.role.findMany({
      select: { id: true, kode: true, nama: true, levelScope: true },
      orderBy: { id: "asc" },
    }),
    prisma.rw.findMany({
      select: { id: true, kode: true, nama: true },
      orderBy: { kode: "asc" },
    }),
    prisma.rt.findMany({
      select: { id: true, nomor: true, nama: true, rwId: true },
      orderBy: [{ rwId: "asc" }, { nomor: "asc" }],
    }),
  ]);

  return {
    // NIK sengaja tidak dikirim ke dropdown (masking data sensitif, PRD KP-11).
    users: users.map(({ warga, ...u }) => ({
      ...u,
      nik: null,
      namaLengkap: warga?.namaLengkap ?? null,
    })),
    roles,
    rws,
    rts,
  };
}