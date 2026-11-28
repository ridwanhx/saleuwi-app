import prisma from "@/lib/prisma";
import { maskNoKk } from "./_lib";

export async function retrieveKartuKeluargaById(
  id: string,
  options?: { maskNoKk?: boolean }
) {
  const kkId = id.trim();
  if (!kkId) {
    throw new Error("KK_ID_REQUIRED");
  }

  const kk = await prisma.kartuKeluarga.findUnique({
    where: { id: kkId },
    select: {
      id: true,
      rtId: true,
      noKk: true,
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

  return (options?.maskNoKk ?? true) ? { ...kk, noKk: maskNoKk(kk.noKk) } : kk;
}