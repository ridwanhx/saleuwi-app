import { getScopeFilters, hasPermission, requirePermission } from "@/lib/authorize";
import { retrievePaymentById } from "@/services/finance/payment/retrieve-payment-by-id";
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import { NextResponse } from "next/server";
import { financeErrorResponse } from "../../../../_lib/errors";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#111827",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 14,
    marginBottom: 18,
  },
  title: { fontSize: 16, fontFamily: "Helvetica-Bold", marginBottom: 4 },
  subtitle: { fontSize: 9, color: "#6b7280" },
  badge: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
    backgroundColor: "#059669",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: "flex-end",
    marginBottom: 4,
  },
  badgePending: {
    backgroundColor: "#d97706",
  },
  grid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 18,
  },
  box: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 6,
    padding: 10,
    backgroundColor: "#f9fafb",
  },
  boxTitle: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#6b7280",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  line: { marginBottom: 2 },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingVertical: 7,
    paddingHorizontal: 8,
    fontFamily: "Helvetica-Bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  colDesc: { flex: 2 },
  colPeriod: { flex: 1 },
  colAmount: { flex: 1, textAlign: "right" },
  totalsWrap: {
    marginTop: 14,
    alignItems: "flex-end",
  },
  totalsBox: { width: 220 },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#111827",
    paddingTop: 6,
    marginTop: 4,
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
  },
  footer: {
    marginTop: 32,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 12,
    textAlign: "center",
    color: "#6b7280",
    fontSize: 9,
  },
});

const rupiah = (n: number) =>
  `Rp ${Math.round(n).toLocaleString("id-ID")}`;

const formatDateId = (value: Date | string | null) => {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
};

const formatMonthYear = (value: Date | string) =>
  new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { user, matchedRoles } = await requirePermission("pembayaran:read");
    const { id } = await context.params;
    const scope = getScopeFilters(user, matchedRoles);
    const shouldMask = !hasPermission(user, "residents:read_sensitive");

    const payment = await retrievePaymentById(id, { maskNoKk: shouldMask });

    // Penegakan scope wilayah/KK
    if (!scope.isGlobal) {
      const allowedByKk = scope.kkId && payment.kkId === scope.kkId;
      const allowedByRt = scope.rtIds.includes(payment.kartuKeluarga.rt.id);
      if (!allowedByKk && !allowedByRt && scope.rwIds.length === 0) {
        return NextResponse.json(
          { status: false, message: "Tidak memiliki akses ke kuitansi ini" },
          { status: 403 }
        );
      }
    }

    const kk = payment.kartuKeluarga;
    const headName = kk.kepalaKeluarga?.namaLengkap ?? "-";
    const isPaid = payment.status === "BERHASIL";
    const invoiceNo =
      payment.midtrans?.orderId ?? `INV-${payment.id.slice(0, 8).toUpperCase()}`;
    const subtotal = payment.items.reduce(
      (sum, item) => sum + item.nominalDialokasikan,
      0
    );

    const doc = (
      <Document title={`Kuitansi ${invoiceNo}`}>
        <Page size="A4" style={styles.page}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Kuitansi Pembayaran Iuran</Text>
              <Text style={styles.subtitle}>
                Pengurus RT {kk.rt.nomor} · Sistem ERP RT/RW
              </Text>
            </View>
            <View>
              <Text style={[styles.badge, !isPaid ? styles.badgePending : {}]}>
                {isPaid ? "LUNAS" : payment.status}
              </Text>
              <Text style={styles.subtitle}>{invoiceNo}</Text>
              <Text style={styles.subtitle}>
                Tanggal: {formatDateId(payment.dibayarPada ?? payment.createdAt)}
              </Text>
            </View>
          </View>

          <View style={styles.grid}>
            <View style={styles.box}>
              <Text style={styles.boxTitle}>Ditagih Kepada</Text>
              <Text style={[styles.line, { fontFamily: "Helvetica-Bold" }]}>
                {headName}
              </Text>
              <Text style={styles.line}>No. KK: {kk.noKk}</Text>
              <Text style={styles.line}>
                {kk.alamatJalan} {kk.nomorRumah ? `No. ${kk.nomorRumah}` : ""}
              </Text>
              <Text style={styles.line}>RT {kk.rt.nomor}</Text>
            </View>

            <View style={styles.box}>
              <Text style={styles.boxTitle}>Ringkasan Pembayaran</Text>
              <Text style={styles.line}>Metode: {payment.metode}</Text>
              <Text style={styles.line}>
                Dibayar: {formatDateId(payment.dibayarPada)}
              </Text>
              {payment.diverifikasiPada && (
                <Text style={styles.line}>
                  Diverifikasi: {formatDateId(payment.diverifikasiPada)}
                </Text>
              )}
              {payment.manual?.bankPengirim && (
                <Text style={styles.line}>
                  Bank Pengirim: {payment.manual.bankPengirim}
                </Text>
              )}
              {payment.midtrans?.transactionId && (
                <Text style={styles.line}>
                  Ref. Midtrans: {payment.midtrans.transactionId}
                </Text>
              )}
            </View>
          </View>

          <View style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 4 }}>
            <View style={styles.tableHeader}>
              <Text style={styles.colDesc}>Jenis Iuran</Text>
              <Text style={styles.colPeriod}>Periode</Text>
              <Text style={styles.colAmount}>Nominal</Text>
            </View>
            {payment.items.map((item) => (
              <View key={item.tagihanId} style={styles.tableRow}>
                <Text style={styles.colDesc}>
                  {item.jenisIuran.nama} ({item.jenisIuran.kode})
                </Text>
                <Text style={styles.colPeriod}>{formatMonthYear(item.periode)}</Text>
                <Text style={styles.colAmount}>
                  {rupiah(item.nominalDialokasikan)}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.totalsWrap}>
            <View style={styles.totalsBox}>
              <View style={styles.totalRow}>
                <Text>Subtotal</Text>
                <Text>{rupiah(subtotal)}</Text>
              </View>
              {payment.biayaLayanan > 0 && (
                <View style={styles.totalRow}>
                  <Text>Biaya Layanan</Text>
                  <Text>{rupiah(payment.biayaLayanan)}</Text>
                </View>
              )}
              <View style={styles.grandTotal}>
                <Text>Total Dibayar</Text>
                <Text>{rupiah(payment.totalBayar)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={{ fontFamily: "Helvetica-Bold", color: "#111827", marginBottom: 4 }}>
              Terima kasih telah memenuhi kewajiban iuran lingkungan.
            </Text>
            <Text>
              Kuitansi digital ini diterbitkan secara otomatis oleh Sistem ERP RT/RW
              dan sah sebagai bukti pembayaran.
            </Text>
          </View>
        </Page>
      </Document>
    );

    const buffer = await renderToBuffer(doc);
    const filename = `kuitansi-${invoiceNo.replace(/[^a-zA-Z0-9-_]/g, "")}.pdf`;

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
      "[GET /api/finance/payments/[id]/invoice/pdf]",
      "Gagal mengunduh kuitansi PDF"
    );
  }
}