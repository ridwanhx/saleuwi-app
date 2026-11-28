import prisma from "@/lib/prisma";
import { normalizeDate, normalizeRequiredText, STATUS_WARGA_AKTIF } from "./_lib";
import { StatusKk } from "@/app/generated/prisma/enums";

export async function deactivateKartuKeluarga(
  id: string,
  payload: { alasan: string; tanggal?: Date }
) {
  const kkId = id.trim();
  if (!kkId) {
    throw new Error("KK_ID_REQUIRED");
  }

  const alasanNonaktif = normalizeRequiredText(payload.alasan, 500, "ALASAN_REQUIRED");
  const tanggal = normalizeDate(payload.tanggal ?? new Date(), "INVALID_TANGGAL");

  const existingKk = await prisma.kartuKeluarga.findUnique({
    where: { id: kkId },
    select: { id: true, status: true },
  });

  if (!existingKk) {
    throw new Error("KK_NOT_FOUND");
  }

  if (existingKk.status === StatusKk.NONAKTIF) {
    throw new Error("KK_ALREADY_INACTIVE");
  }

  const activeMembers = await prisma.warga.count({
    where: { kkId, status: { in: STATUS_WARGA_AKTIF } },
  });
  if (activeMembers > 0) {
    throw new Error("KK_HAS_ACTIVE_MEMBERS");
  }

  return await prisma.kartuKeluarga.update({
    where: { id: kkId },
    data: {
      status: StatusKk.NONAKTIF,
      dinonaktifkanPada: tanggal,
      alasanNonaktif,
    },
    select: {
      id: true,
      status: true,
      dinonaktifkanPada: true,
      alasanNonaktif: true,
    },
  });
}