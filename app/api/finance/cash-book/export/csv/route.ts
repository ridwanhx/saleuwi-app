import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { retrieveCashBook } from "@/services/finance/ledger/retrieve-cash-book";
import { financeErrorResponse } from "../../../_lib/errors";

function csvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

function toIsoDate(value: Date | string): string {
  const d = value instanceof Date ? value : new Date(value);
  return d.toISOString().slice(0, 10);
}

export async function GET(req: Request) {
  try {
    const { user } = await requirePermission("kas:read");
    const { searchParams } = new URL(req.url);

    const rtId = searchParams.get("rtId")?.trim() ?? "";
    const startDate = searchParams.get("startDate")?.trim() ?? "";
    const endDate = searchParams.get("endDate")?.trim() ?? "";

    if (!rtId) throw new Error("RT_ID_REQUIRED");
    if (!startDate) throw new Error("INVALID_START_DATE");
    if (!endDate) throw new Error("INVALID_END_DATE");

    const rt = await prisma.rt.findUnique({
      where: { id: rtId },
      select: { id: true, rwId: true, nomor: true },
    });
    if (!rt) throw new Error("RT_NOT_FOUND");

    const isWargaOnly =
      user.roles.length > 0 && user.roles.every((r) => r.kode === "WARGA");

    if (isWargaOnly) {
      if (!user.kkId) throw new Error("FORBIDDEN");
      const kk = await prisma.kartuKeluarga.findUnique({
        where: { id: user.kkId },
        select: { rtId: true },
      });
      if (!kk || kk.rtId !== rt.id) throw new Error("FORBIDDEN");
    } else {
      await requirePermission("kas:read", { rtId: rt.id, rwId: rt.rwId });
    }

    const book = await retrieveCashBook({ rtId: rt.id, startDate, endDate });
    const rtLabel = `RT ${String(rt.nomor).padStart(2, "0")}`;

    let running = book.saldoAwal;
    const lines: string[] = [
      ["Laporan Buku Kas", rtLabel, `Periode ${startDate} s.d. ${endDate}`].map(csvCell).join(","),
      ["Saldo Awal", book.saldoAwal].map(csvCell).join(","),
      ["Total Pemasukan", book.totalMasuk].map(csvCell).join(","),
      ["Total Pengeluaran", book.totalKeluar].map(csvCell).join(","),
      ["Saldo Akhir", book.saldoAkhir].map(csvCell).join(","),
      "",
      [
        "Tanggal",
        "Uraian",
        "Pihak Terkait",
        "Kategori",
        "Arah",
        "Masuk",
        "Keluar",
        "Saldo",
        "Status",
      ]
        .map(csvCell)
        .join(","),
    ];

    for (const item of book.mutasi) {
      const isIn = item.kategori.arah === "MASUK";
      running += isIn ? item.nominal : -item.nominal;
      const status = [
        item.pembayaranId ? "Otomatis dari pembayaran" : null,
        item.sudahDikoreksi ? "Sudah dikoreksi" : null,
        item.koreksiDariId ? "Transaksi pembalik" : null,
      ]
        .filter(Boolean)
        .join(" | ");

      lines.push(
        [
          toIsoDate(item.tanggal),
          item.deskripsi,
          item.pihakTerkait ?? "",
          item.kategori.nama,
          item.kategori.arah,
          isIn ? item.nominal : 0,
          isIn ? 0 : item.nominal,
          running,
          status,
        ]
          .map(csvCell)
          .join(","),
      );
    }

    // BOM UTF-8 agar Microsoft Excel membaca kolom & karakter Indonesia dengan benar
    const csvContent = `\uFEFF${lines.join("\r\n")}`;
    const filename = `laporan-buku-kas-${rtLabel.toLowerCase().replace(/\s+/g, "-")}-${startDate}-${endDate}.csv`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return financeErrorResponse(
      error,
      "GET /api/finance/cash-book/export/csv",
      "Gagal membuat laporan CSV buku kas"
    );
  }
}