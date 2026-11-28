import { StatusKk } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";

export async function reactivateKartuKeluarga(id: string) {
  const kkId = id.trim();
  if (!kkId) {
    throw new Error("KK_ID_REQUIRED");
  }

  const existingKk = await prisma.kartuKeluarga.findUnique({
    where: { id: kkId },
    select: { id: true, status: true },
  });

  if (!existingKk) {
    throw new Error("KK_NOT_FOUND");
  }

  if (existingKk.status === StatusKk.AKTIF) {
    throw new Error("KK_ALREADY_ACTIVE");
  }

  return await prisma.kartuKeluarga.update({
    where: { id: kkId },
    data: {
      status: StatusKk.AKTIF,
      dinonaktifkanPada: null,
      alasanNonaktif: null,
    },
    select: {
      id: true,
      noKk: true,
      status: true,
      dinonaktifkanPada: true,
      alasanNonaktif: true,
    },
  });
}