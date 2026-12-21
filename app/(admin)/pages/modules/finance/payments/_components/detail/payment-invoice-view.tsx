"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ArrowLeft, Check, Download, Printer, Wallet, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { METHOD_LABEL } from "../../_constants/payment";
import { usePaymentDetail } from "../../_hooks/use-payment-detail";
import {
  formatDate,
  formatPeriode,
  formatRt,
  formatRupiah,
  getKkTitle,
} from "../../_utils/payment-formatters";
import { PaymentStatusBadge } from "../shared/payment-status-badge";
import { PaymentDetailFallback } from "./payment-detail-fallback";

type PaymentInvoiceViewProps = {
  id: string;
};

export function PaymentInvoiceView({ id }: PaymentInvoiceViewProps) {
  const { payment, loading, error, reload } = usePaymentDetail(id);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  if (loading && !payment) return <PaymentDetailFallback />;

  if (!payment) {
    return (
      <EmptyState
        icon={<Wallet className="h-8 w-8" />}
        title="Kuitansi tidak tersedia"
        description={error ?? "Data pembayaran tidak ditemukan."}
        action={{ label: "Coba lagi", onClick: reload }}
      />
    );
  }

  const kk = payment.kartuKeluarga;
  const title = getKkTitle(kk);
  const isPaid = payment.status === "BERHASIL";
  const invoiceNo =
    payment.midtrans?.orderId ?? `INV-${payment.id.slice(0, 8).toUpperCase()}`;
  const subtotal = payment.items.reduce((sum, item) => sum + item.nominalDialokasikan, 0);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      const res = await fetch(`/api/finance/payments/${payment.id}/invoice/pdf`);
      if (!res.ok) {
        throw new Error("Gagal mengunduh kuitansi PDF. Silakan coba lagi.");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `kuitansi-${invoiceNo}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setDownloadError(
        err instanceof Error ? err.message : "Gagal mengunduh kuitansi PDF.",
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <Button variant="outline" className="w-full sm:w-auto">
          <Link
            href={`/pages/modules/finance/payments/detail/${payment.id}`}
            className="inline-flex w-full items-center justify-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Detail
          </Link>
        </Button>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            type="button"
            variant="outline"
            onClick={() => window.print()}
            className="w-full gap-2 sm:w-auto"
          >
            <Printer className="h-4 w-4" />
            Print
          </Button>
          <Button
            type="button"
            onClick={() => void handleDownloadPdf()}
            disabled={downloading}
            className="w-full gap-2 sm:w-auto"
          >
            <Download className="h-4 w-4" />
            {downloading ? "Mengunduh..." : "Download PDF"}
          </Button>
        </div>
      </div>

      {downloadError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg bg-destructive/15 px-4 py-3 text-sm text-destructive print:hidden"
        >
          <span>{downloadError}</span>
          <button
            type="button"
            onClick={() => setDownloadError(null)}
            aria-label="Tutup pemberitahuan"
            className="cursor-pointer rounded p-1 hover:bg-destructive/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <Card className="mx-auto max-w-full print:max-w-none print:border-0 print:shadow-none">
        <CardContent className="space-y-8 p-6 sm:p-8">
          <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight">Kuitansi Pembayaran Iuran</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Pengurus {formatRt(kk)} · Sistem ERP RT/RW
              </p>
            </div>

            <div className="space-y-1 sm:text-right">
              <div>
                {isPaid ? (
                  <Badge className="gap-1 bg-emerald-600 text-white hover:bg-emerald-600">
                    <Check className="h-3.5 w-3.5" />
                    LUNAS
                  </Badge>
                ) : (
                  <PaymentStatusBadge status={payment.status} />
                )}
              </div>
              <p className="font-mono text-xs text-muted-foreground">{invoiceNo}</p>
              <p className="text-xs text-muted-foreground">
                Tanggal: {formatDate(payment.dibayarPada ?? payment.createdAt)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Ditagih Kepada
              </p>
              <p className="font-semibold">{title}</p>
              <p className="text-muted-foreground">No. KK: {kk.noKk}</p>
              <p className="text-muted-foreground">
                {kk.alamatJalan} {kk.nomorRumah ? `No. ${kk.nomorRumah}` : ""}
              </p>
              <p className="text-muted-foreground">{formatRt(kk)}</p>
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Ringkasan Pembayaran
              </p>
              <p>
                <span className="text-muted-foreground">Metode:</span>{" "}
                <span className="font-medium">
                  {METHOD_LABEL[payment.metode] ?? payment.metode}
                </span>
              </p>
              {payment.dibayarPada && (
                <p>
                  <span className="text-muted-foreground">Dibayar Pada:</span>{" "}
                  {formatDate(payment.dibayarPada)}
                </p>
              )}
              {payment.diverifikasiPada && (
                <p>
                  <span className="text-muted-foreground">Diverifikasi:</span>{" "}
                  {formatDate(payment.diverifikasiPada)}
                </p>
              )}
              {payment.manual?.bankPengirim && (
                <p>
                  <span className="text-muted-foreground">Bank Pengirim:</span>{" "}
                  {payment.manual.bankPengirim}
                </p>
              )}
              {payment.midtrans?.transactionId && (
                <p className="truncate">
                  <span className="text-muted-foreground">Ref. Midtrans:</span>{" "}
                  <span className="font-mono text-xs">{payment.midtrans.transactionId}</span>
                </p>
              )}
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="data-table w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Jenis Iuran</th>
                  <th className="px-4 py-3 font-medium">Periode</th>
                  <th className="px-4 py-3 text-right font-medium">Nominal</th>
                </tr>
              </thead>
              <tbody>
                {payment.items.map((item) => (
                  <tr key={item.tagihanId} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium">{item.jenisIuran.nama}</p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {item.jenisIuran.kode}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatPeriode(item.periode)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {formatRupiah(item.nominalDialokasikan)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>
              {payment.biayaLayanan > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Biaya Layanan</span>
                  <span>{formatRupiah(payment.biayaLayanan)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
                <span>Total Dibayar</span>
                <span>{formatRupiah(payment.totalBayar)}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-6 text-center text-xs text-muted-foreground">
            <p className="font-medium text-foreground">
              Terima kasih telah memenuhi kewajiban iuran lingkungan.
            </p>
            <p className="mt-1">
              Kuitansi digital ini diterbitkan secara otomatis oleh Sistem ERP RT/RW dan sah
              sebagai bukti pembayaran.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}