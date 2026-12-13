import { StatusKk } from "@/app/generated/prisma/enums";
import { decryptNoKk } from "@/lib/nik-crypto";
import prisma from "@/lib/prisma";

export async function reactivateKartuKeluarga(id: string) {
  const kkId = id.trim();
  if (!kkId) {
    throw new Error("KK_ID_REQUIRED");
  }

  const existingKk = await prisma.kartuKeluarga.findFirst({
    where: { id: kkId, deletedAt: null },
    select: { id: true, status: true },
  });

  if (!existingKk) {
    throw new Error("KK_NOT_FOUND");
  }

  if (existingKk.status === StatusKk.AKTIF) {
    throw new Error("KK_ALREADY_ACTIVE");
  }

  const { noKkEnc, ...rest } = await prisma.kartuKeluarga.update({
    where: { id: kkId },
    data: {
      status: StatusKk.AKTIF,
      dinonaktifkanPada: null,
      alasanNonaktif: null,
    },
    select: {
      id: true,
      noKkEnc: true,
      status: true,
      dinonaktifkanPada: true,
      alasanNonaktif: true,
    },
  });

  return { ...rest, noKk: decryptNoKk(noKkEnc) };
}