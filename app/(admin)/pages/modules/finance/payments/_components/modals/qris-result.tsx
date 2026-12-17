import type { QrisResult as QrisResultData } from "../../_types/payment";
import { formatDate, formatRupiah } from "../../_utils/payment-formatters";

export function QrisResult({ qris }: { qris: QrisResultData }) {
  const { midtrans } = qris;

  return (
    <div className="space-y-4 text-center">
      {midtrans?.qrUrl ? (
        // QR berasal dari Midtrans (domain eksternal), jadi tidak lewat next/image.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={midtrans.qrUrl}
          alt="QRIS pembayaran iuran"
          className="mx-auto h-56 w-56 rounded-lg border border-border bg-white p-2"
        />
      ) : (
        <p className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
          QR belum tersedia. Tutup dialog ini lalu muat ulang data pembayaran.
        </p>
      )}

      <div className="space-y-1 rounded-md border bg-muted/40 p-3 text-sm">
        <p className="text-lg font-semibold">{formatRupiah(qris.totalBayar)}</p>
        {midtrans && (
          <>
            <p className="text-xs text-muted-foreground">Order ID: {midtrans.orderId}</p>
            <p className="text-xs text-muted-foreground">
              Berlaku hingga {formatDate(midtrans.expiryTime)}
            </p>
          </>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        Scan dengan aplikasi e-wallet atau mobile banking. Status pembayaran diperbarui otomatis setelah
        pembayaran diterima.
      </p>
    </div>
  );
}
