import { ArahTransaksi } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { normalizeDate, normalizeUuid } from "../_lib";

export async function retrieveCashBook(options: {
  rtId: string;
  startDate: Date | string;
  endDate: Date | string;
}) {
  const rtId = normalizeUuid(options.rtId, "RT_ID_REQUIRED");
  const startDate = normalizeDate(options.startDate, "INVALID_START_DATE");
  const endDate = normalizeDate(options.endDate, "INVALID_END_DATE");
  if (endDate < startDate) throw new Error("INVALID_DATE_RANGE");

  const [priorMasuk, priorKeluar, entries] = await prisma.$transaction([
    prisma.transaksiKas.aggregate({
      where: {
        rtId,
        tanggal: { lt: startDate },
        kategori: { arah: ArahTransaksi.MASUK },
      },
      _sum: { nominal: true },
    }),
    prisma.transaksiKas.aggregate({
      where: {
        rtId,
        tanggal: { lt: startDate },
        kategori: { arah: ArahTransaksi.KELUAR },
      },
      _sum: { nominal: true },
    }),
    prisma.transaksiKas.findMany({
      where: {
        rtId,
        tanggal: { gte: startDate, lte: endDate },
      },
      select: {
        id: true,
        tanggal: true,
        nominal: true,
        deskripsi: true,
        pihakTerkait: true,
        pembayaranId: true,
        berkasId: true,
        berkas: { select: { id: true, namaAsli: true, mimeType: true } },
        koreksiDariId: true,
        createdAt: true,
        kategori: { select: { id: true, kode: true, nama: true, arah: true } },
        koreksi: { select: { id: true }, take: 1 },
      },
      orderBy: [{ tanggal: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  const saldoAwal =
    Number(priorMasuk._sum.nominal ?? BigInt(0)) -
    Number(priorKeluar._sum.nominal ?? BigInt(0));

  let totalMasuk = 0;
  let totalKeluar = 0;

  const mutasi = entries.map(({ nominal, koreksi, ...item }) => {
    const amount = Number(nominal);
    if (item.kategori.arah === ArahTransaksi.MASUK) totalMasuk += amount;
    else totalKeluar += amount;

    return {
      ...item,
      nominal: amount,
      sudahDikoreksi: koreksi.length > 0,
    };
  });

  const saldoAkhir = saldoAwal + totalMasuk - totalKeluar;

  return {
    rtId,
    startDate,
    endDate,
    saldoAwal,
    totalMasuk,
    totalKeluar,
    saldoAkhir,
    mutasi,
  };
}