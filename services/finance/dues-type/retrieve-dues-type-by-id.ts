import prisma from "@/lib/prisma";
import { normalizeUuid, serializeTarif } from "../_lib";

export async function retrieveJenisIuranById(id: string) {
  const duesTypeId = normalizeUuid(id, "DUES_TYPE_ID_REQUIRED");

  const item = await prisma.jenisIuran.findFirst({
    where: { id: duesTypeId, deletedAt: null },
    select: {
      id: true,
      rtId: true,
      kode: true,
      nama: true,
      isAktif: true,
      createdAt: true,
      updatedAt: true,
      rt: {
        select: {
          id: true,
          nomor: true,
          rwId: true,
          rw: { select: { id: true, kode: true, nama: true } },
        },
      },
      tarifIuran: {
        orderBy: [{ berlakuMulai: "desc" }],
        select: {
          id: true,
          namaKategori: true,
          nominal: true,
          berlakuMulai: true,
          berlakuSampai: true,
        },
      },
      _count: {
        select: { langgananIuran: { where: { status: "AKTIF" } } },
      },
    },
  });

  if (!item) throw new Error("DUES_TYPE_NOT_FOUND");

  const { tarifIuran, _count, ...rest } = item;
  return {
    ...rest,
    tarifIuran: tarifIuran.map(serializeTarif),
    jumlahLanggananAktif: _count.langgananIuran,
  };
}