import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { retrieveCashBook } from "@/services/finance/ledger/retrieve-cash-book";
import { financeErrorResponse } from "../../../_lib/errors";

const styles = StyleSheet.create({
  page: { padding: 28, fontSize: 9, color: "#111827", fontFamily: "Helvetica" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: "#d1d5db",
    paddingBottom: 10,
    marginBottom: 12,
  },
  title: { fontSize: 15, fontWeight: 700, marginBottom: 3 },
  subtitle: { fontSize: 9, color: "#4b5563" },
  summaryGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  summaryCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 4,
    padding: 8,
    backgroundColor: "#f9fafb",
  },
  summaryLabel: { fontSize: 7.5, color: "#6b7280", marginBottom: 3 },
  summaryValue: { fontSize: 10, fontWeight: 700 },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#d1d5db",
    paddingVertical: 6,
    paddingHorizontal: 4,
    fontWeight: 700,
    fontSize: 8,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#e5e7eb",
    paddingVertical: 5,
    paddingHorizontal: 4,
    fontSize: 8,
  },
  colDate: { width: "12%" },
  colDesc: { width: "30%", paddingRight: 6 },
  colCat: { width: "16%", paddingRight: 4 },
  colNum: { width: "14%", textAlign: "right" },
  metaText: { fontSize: 7, color: "#6b7280", marginTop: 1 },
  empty: { padding: 16, textAlign: "center", color: "#6b7280" },
  footer: {
    marginTop: 14,
    paddingTop: 8,
    borderTopWidth: 0.5,
    borderTopColor: "#d1d5db",
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7.5,
    color: "#6b7280",
  },
});

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const formatDate = (value: Date | string) => {
  const d = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
};

type CashBookPdfRow = {
  id: string;
  tanggal: Date | string;
  deskripsi: string;
  pihakTerkait: string | null;
  pembayaranId: string | null;
  sudahDikoreksi: boolean;
  nominal: number;
  saldo: number;
  isIn: boolean;
  kategori: { nama: string };
};

type CashBookPdfProps = {
  rtLabel: string;
  startDate: string;
  endDate: string;
  printedAt: string;
  saldoAwal: number;
  totalMasuk: number;
  totalKeluar: number;
  saldoAkhir: number;
  rows: CashBookPdfRow[];
};

function buildCashBookPdfDocument({
  rtLabel,
  startDate,
  endDate,
  printedAt,
  saldoAwal,
  totalMasuk,
  totalKeluar,
  saldoAkhir,
  rows,
}: CashBookPdfProps) {
  return (
    <Document title={`Laporan Buku Kas ${rtLabel} (${startDate} - ${endDate})`}>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Laporan Buku Kas {rtLabel}</Text>
            <Text style={styles.subtitle}>
              Periode {formatDate(startDate)} s.d. {formatDate(endDate)} · Sistem ERP RT/RW
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.subtitle}>Dicetak: {printedAt}</Text>
            <Text style={styles.metaText}>{rows.length} transaksi</Text>
          </View>
        </View>

        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Saldo Awal</Text>
            <Text style={styles.summaryValue}>{formatRupiah(saldoAwal)}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Pemasukan</Text>
            <Text style={[styles.summaryValue, { color: "#15803d" }]}>
              {formatRupiah(totalMasuk)}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Pengeluaran</Text>
            <Text style={[styles.summaryValue, { color: "#b91c1c" }]}>
              {formatRupiah(totalKeluar)}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Saldo Akhir</Text>
            <Text style={styles.summaryValue}>{formatRupiah(saldoAkhir)}</Text>
          </View>
        </View>

        <View style={styles.tableHeader}>
          <Text style={styles.colDate}>Tanggal</Text>
          <Text style={styles.colDesc}>Uraian</Text>
          <Text style={styles.colCat}>Kategori</Text>
          <Text style={styles.colNum}>Masuk</Text>
          <Text style={styles.colNum}>Keluar</Text>
          <Text style={styles.colNum}>Saldo</Text>
        </View>

        {rows.length === 0 ? (
          <Text style={styles.empty}>Tidak ada transaksi pada periode ini.</Text>
        ) : (
          rows.map((row) => {
            const notes = [
              row.pihakTerkait,
              row.pembayaranId ? "Otomatis dari pembayaran" : null,
              row.sudahDikoreksi ? "Sudah dikoreksi" : null,
            ].filter(Boolean);

            return (
              <View key={row.id} style={styles.tableRow} wrap={false}>
                <Text style={styles.colDate}>{formatDate(row.tanggal)}</Text>
                <View style={styles.colDesc}>
                  <Text>{row.deskripsi}</Text>
                  {notes.length > 0 && (
                    <Text style={styles.metaText}>{notes.join(" · ")}</Text>
                  )}
                </View>
                <Text style={styles.colCat}>{row.kategori.nama}</Text>
                <Text style={[styles.colNum, { color: row.isIn ? "#15803d" : "#6b7280" }]}>
                  {row.isIn ? formatRupiah(row.nominal) : "-"}
                </Text>
                <Text style={[styles.colNum, { color: !row.isIn ? "#b91c1c" : "#6b7280" }]}>
                  {row.isIn ? "-" : formatRupiah(row.nominal)}
                </Text>
                <Text style={[styles.colNum, { fontWeight: 700 }]}>
                  {formatRupiah(row.saldo)}
                </Text>
              </View>
            );
          })
        )}

        <View style={styles.footer} fixed>
          <Text>Laporan Buku Kas · {rtLabel}</Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Halaman ${pageNumber} dari ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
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

    let running = book.saldoAwal;
    const rows: CashBookPdfRow[] = book.mutasi.map((item) => {
      const isIn = item.kategori.arah === "MASUK";
      running += isIn ? item.nominal : -item.nominal;
      return { ...item, isIn, saldo: running };
    });

    const rtLabel = `RT ${String(rt.nomor).padStart(2, "0")}`;
    const printedAt = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date());

    const buffer = await renderToBuffer(
      buildCashBookPdfDocument({
        rtLabel,
        startDate,
        endDate,
        printedAt,
        saldoAwal: book.saldoAwal,
        totalMasuk: book.totalMasuk,
        totalKeluar: book.totalKeluar,
        saldoAkhir: book.saldoAkhir,
        rows,
      }),
    );

    const filename = `laporan-buku-kas-${rtLabel.toLowerCase().replace(/\s+/g, "-")}-${startDate}-${endDate}.pdf`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return financeErrorResponse(
      error,
      "GET /api/finance/cash-book/export/pdf",
      "Gagal membuat laporan PDF buku kas"
    );
  }
}