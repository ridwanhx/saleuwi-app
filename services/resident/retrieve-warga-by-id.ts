import { decryptNik } from "@/lib/nik-crypto";
import prisma from "@/lib/prisma";
import { maskNik } from "./_lib";

export async function retrieveWargaById(id: string, options?: { maskNik?: boolean }) {
  const wargaId = id.trim();
  if (!wargaId) throw new Error("WARGA_ID_REQUIRED");

  const warga = await prisma.warga.findUnique({
    where: { id: wargaId },
    select: {
      id: true,
      kkId: true,
      nikEnc: true,
      namaLengkap: true,
      jenisKelamin: true,
      tempatLahir: true,
      tanggalLahir: true,
      golonganDarah: true,
      statusPerkawinan: true,
      tanggalPerkawinan: true,
      hubunganKeluarga: true,
      kewarganegaraan: true,
      noPaspor: true,
      noKitap: true,
      namaAyah: true,
      namaIbu: true,
      noHp: true,
      status: true,
      statusSejak: true,
      agama: { select: { id: true, nama: true } },
      pendidikan: { select: { id: true, nama: true } },
      pekerjaan: { select: { id: true, nama: true } },
      kartuKeluarga: {
        select: {
          id: true,
          noKk: true,
          rtId: true,
          status: true,
          rt: {
            select: {
              nomor: true,
              rwId: true,
              rw: {
                select: {
                  kode: true,
                  nama: true,
                },
              },
            },
          },
        },
      },
      riwayatStatus: {
        select: {
          id: true,
          statusLama: true,
          statusBaru: true,
          tanggalEfektif: true,
          keterangan: true,
          alamatTujuan: true,
        },
        orderBy: { tanggalEfektif: "desc" },
      },
    },
  });

  if (!warga) throw new Error("WARGA_NOT_FOUND");

  const { nikEnc, ...rest } = warga;
  const nik = decryptNik(nikEnc);
  return { ...rest, nik: (options?.maskNik ?? true) ? maskNik(nik) : nik };
}