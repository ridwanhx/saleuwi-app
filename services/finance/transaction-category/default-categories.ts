import { ArahTransaksi } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";

const DEFAULT_CATEGORIES: Array<{
  kode: string;
  nama: string;
  arah: ArahTransaksi;
}> = [
  // Pemasukan
  { kode: "IURAN_WARGA", nama: "Iuran Warga", arah: ArahTransaksi.MASUK },
  { kode: "SUMBANGAN", nama: "Sumbangan / Donasi / Hibah", arah: ArahTransaksi.MASUK },
  { kode: "DANA_KEGIATAN", nama: "Dana Kegiatan / Sponsor", arah: ArahTransaksi.MASUK },
  { kode: "DENDA_TATA_TERTIB", nama: "Denda / Sanksi Administrasi", arah: ArahTransaksi.MASUK },
  { kode: "BUNGA_BANK", nama: "Bunga / Bagi Hasil Bank", arah: ArahTransaksi.MASUK },
  { kode: "LAINNYA_MASUK", nama: "Pemasukan Lainnya", arah: ArahTransaksi.MASUK },
  { kode: "KOREKSI_MASUK", nama: "Koreksi Pemasukan", arah: ArahTransaksi.MASUK },

  // Pengeluaran
  { kode: "OPERASIONAL", nama: "Operasional RT", arah: ArahTransaksi.KELUAR },
  { kode: "PEMELIHARAAN", nama: "Pemeliharaan Fasilitas", arah: ArahTransaksi.KELUAR },
  { kode: "KEBERSIHAN", nama: "Kebersihan & Pengangkutan Sampah", arah: ArahTransaksi.KELUAR },
  { kode: "KEAMANAN", nama: "Keamanan & Ronda", arah: ArahTransaksi.KELUAR },
  { kode: "LISTRIK_AIR", nama: "Listrik, Air & Penerangan Jalan", arah: ArahTransaksi.KELUAR },
  { kode: "KEGIATAN_WARGA", nama: "Acara & Kegiatan Warga", arah: ArahTransaksi.KELUAR },
  { kode: "BANTUAN_SOSIAL", nama: "Santunan / Bantuan Sosial", arah: ArahTransaksi.KELUAR },
  { kode: "ATK_ADMIN", nama: "ATK & Administrasi", arah: ArahTransaksi.KELUAR },
  { kode: "LAINNYA_KELUAR", nama: "Pengeluaran Lainnya", arah: ArahTransaksi.KELUAR },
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