import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PaymentDetail } from "../../_types/payment";
import { formatDate, formatRupiah, getProofHref } from "../../_utils/payment-formatters";
import { ProofPreview } from "../shared/proof-preview";
import { InfoRow } from "./info-row";

const MONO = "break-all font-mono text-xs";

/** Baris informasi sesuai metode: transfer manual (bukti) atau QRIS (Midtrans), plus verifikasi & buku kas. */
export function PaymentMethodCard({ payment }: { payment: PaymentDetail }) {
  const { manual, midtrans, transaksiKas } = payment;
  const proofHref = manual ? getProofHref(manual.berkasId) : null;

  return (
    <Card className="min-w-0">
      <CardHeader className="px-4 py-4 sm:px-6">
        <CardTitle className="text-base sm:text-lg">Informasi Pembayaran</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5 px-4 pb-5 text-xs sm:px-6 sm:text-sm">
        {manual && (
          <>
            <InfoRow label="Bank pengirim" value={manual.bankPengirim || "-"} />
            <InfoRow label="Nama pengirim" value={manual.namaPengirim || "-"} />
            <InfoRow label="Tanggal transfer" value={formatDate(manual.tanggalTransfer, "date")} />
            {proofHref && (
              <div className="space-y-1.5 pt-1">
                <p className="text-muted-foreground">Bukti transfer</p>
                <ProofPreview
                  src={proofHref}
                  href={proofHref}
                  fileName={manual.berkas.namaAsli}
                  mimeType={manual.berkas.mimeType}
                  maxHeightClass="max-h-72"
                />
              </div>
            )}
          </>
        )}

        {midtrans && (
          <>
            <InfoRow label="Order ID" value={midtrans.orderId} valueClassName={MONO} />
            <InfoRow label="Transaction ID" value={midtrans.transactionId || "-"} valueClassName={MONO} />
            <InfoRow label="Status transaksi" value={midtrans.transactionStatus} />
            <InfoRow label="Fraud status" value={midtrans.fraudStatus || "-"} />
            <InfoRow label="Kedaluwarsa" value={formatDate(midtrans.expiryTime)} />
            <InfoRow label="Settlement" value={formatDate(midtrans.settlementTime)} />
          </>
        )}

        {!manual && !midtrans && (
          <p className="text-muted-foreground">Tidak ada informasi tambahan untuk metode ini.</p>
        )}

        <div className="space-y-2.5 border-t border-border pt-3">
          <InfoRow label="Catatan verifikasi" value={payment.catatanVerifikasi || "-"} />
          <InfoRow
            label="Buku kas"
            value={
              transaksiKas
                ? `${formatRupiah(transaksiKas.nominal)} · ${formatDate(transaksiKas.tanggal, "date")}`
                : "Belum tercatat"
            }
          />
        </div>
      </CardContent>
    </Card>
  );
}