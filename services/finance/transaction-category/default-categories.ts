import { ArahTransaksi } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";

const DEFAULT_CATEGORIES: Array<{
  kode: string;
  nama: string;
  arah: ArahTransaksi;
}> = [
  { kode: "IURAN_WARGA", nama: "Iuran Warga", arah: ArahTransaksi.MASUK },
  { kode: "SUMBANGAN", nama: "Sumbangan / Donasi / Hibah", arah: ArahTransaksi.MASUK },
  { kode: "OPERASIONAL", nama: "Operasional RT", arah: ArahTransaksi.KELUAR },
  { kode: "PEMELIHARAAN", nama: "Pemeliharaan Fasilitas", arah: ArahTransaksi.KELUAR },
  { kode: "KOREKSI_MASUK", nama: "Koreksi Pemasukan", arah: ArahTransaksi.MASUK },
  { kode: "KOREKSI_KELUAR", nama: "Koreksi Pengeluaran", arah: ArahTransaksi.KELUAR },
];

export async function ensureDefaultKategoriTransaksi() {
  for (const item of DEFAULT_CATEGORIES) {
    const existing = await prisma.kategoriTransaksi.findFirst({
      where: { rtId: null, kode: item.kode },
      select: { id: true },
    });
    if (!existing) {
      await prisma.kategoriTransaksi.create({
        data: { rtId: null, ...item },
      });
    }
  }
}

export async function retrieveKategoriTransaksi(rtId?: string) {
  return prisma.kategoriTransaksi.findMany({
    where: {
      OR: [{ rtId: null }, ...(rtId ? [{ rtId }] : [])],
    },
    orderBy: [{ arah: "asc" }, { nama: "asc" }],
    select: {
      id: true,
      rtId: true,
      kode: true,
      nama: true,
      arah: true,
      parentId: true,
    },
  });
}