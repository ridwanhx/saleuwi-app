import prisma from "@/lib/prisma";
import { normalizeDate, normalizeUuid, USER_ROLE_SELECT } from "./_lib";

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