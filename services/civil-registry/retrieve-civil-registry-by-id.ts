import prisma from "@/lib/prisma";
import { maskNoKk } from "./_lib";
import { decryptNoKk } from "@/lib/nik-crypto";

export async function retrieveKartuKeluargaById(
  id: string,
  options?: { maskNoKk?: boolean; includeDeleted?: boolean }
) {
  const kkId = id.trim();
  if (!kkId) {
    throw new Error("KK_ID_REQUIRED");
  }

  const kk = await prisma.kartuKeluarga.findFirst({
    where: {
      id: kkId,
      ...(options?.includeDeleted ? {} : { deletedAt: null }),
    },
    select: {
      id: true,
      rtId: true,
      noKkEnc: true,
      alamatJalan: true,
      blok: true,
      nomorRumah: true,
      kodePos: true,
      tanggalDikeluarkan: true,
      status: true,
      tanggalTerdaftar: true,
      dinonaktifkanPada: true,
      alasanNonaktif: true,
      rt: {
        select: {
          id: true,
          nomor: true,
          rw: { select: { id: true, kode: true, nama: true } },
        },
      },
      // NIK sengaja tidak di-select: terenkripsi, dikelola warga.service
      warga: {
        select: {
          id: true,
          namaLengkap: true,
          jenisKelamin: true,
          tanggalLahir: true,
          hubunganKeluarga: true,
          status: true,
        },
        orderBy: { tanggalLahir: "asc" },
      },
    },
  });

  if (!kk) {
    throw new Error("KK_NOT_FOUND");
  }

  const plainNoKk = decryptNoKk(kk.noKkEnc);
  const { noKkEnc: _, ...rest } = kk;
  return {
    ...rest,
    noKk: (options?.maskNoKk ?? true) ? maskNoKk(plainNoKk) : plainNoKk,
  };
}