"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { Printer, RefreshCcw, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { usePaymentDetail } from "../../_hooks/use-payment-detail";
import { paymentApi } from "../../_services/payment-api";
import type { FeedbackBanner } from "../../_types/payment";
import { PaymentFeedbackBanner } from "../list/payment-feedback-banner";
import { VerifyPaymentModal } from "../modals/verify-payment-modal";
import { PaymentDetailFallback } from "./payment-detail-fallback";
import { PaymentDetailStats } from "./payment-detail-stats";
import { PaymentItemsTable } from "./payment-items-table";
import { PaymentMethodCard } from "./payment-method-card";
import { PaymentProfileCard } from "./payment-profile-card";

type PaymentDetailViewProps = { id: string; canVerify?: boolean };

export function PaymentDetailView({ id, canVerify = false }: PaymentDetailViewProps) {
  const { payment, loading, error, reload } = usePaymentDetail(id);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);

  if (loading && !payment) return <PaymentDetailFallback />;

  if (!payment) {
    return (
      <EmptyState
        icon={<Wallet className="h-8 w-8" />}
        title="Detail pembayaran tidak tersedia"
        description={error ?? "Data pembayaran tidak ditemukan."}
        action={{ label: "Coba lagi", onClick: reload }}
      />
    );
  }

  const needsVerification = canVerify && payment.status === "PENDING" && Boolean(payment.manual);
  const isPaid = payment.status === "BERHASIL";
  const canSyncMidtrans =
    Boolean(payment.midtrans) &&
    (payment.status === "PENDING" || payment.status === "BERHASIL");

  const handleSync = async () => {
    setSyncing(true);
    setBanner(null);
    try {
      const result = await paymentApi.sync(payment.id);
      if (result.ok) {
        setBanner({
          type: "success",
          text: result.message || "Status pembayaran berhasil disinkronkan.",
        });
        await reload();
      } else {
        setBanner({
          type: "error",
          text: result.message || "Gagal menyinkronkan status pembayaran.",
        });
      }
    } catch (err) {
      console.error("Gagal menyinkronkan status pembayaran:", err);
      setBanner({
        type: "error",
        text: "Terjadi kesalahan jaringan saat memeriksa status ke Midtrans.",
      });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <PaymentFeedbackBanner banner={banner} onDismiss={() => setBanner(null)} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <PaymentProfileCard payment={payment} />

        <div className="min-w-0 space-y-6 lg:col-span-2">
          {needsVerification && (
            <Card>
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <p className="text-sm">Bukti transfer ini menunggu verifikasi bendahara.</p>
                <Button onClick={() => setVerifyOpen(true)}>Verifikasi Bukti</Button>
              </CardContent>
            </Card>
          )}
          {canSyncMidtrans && (
            <Card>
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <p className="text-sm">
                  {payment.status === "PENDING"
                    ? "Sudah membayar QRIS tapi status belum berubah? Sinkronkan langsung dari Midtrans."
                    : "Periksa ulang status terbaru transaksi (mis. jika ada refund di Midtrans)."}
                </p>
                <Button variant="outline" onClick={handleSync} disabled={syncing}>
                  <RefreshCcw className={cn("h-4 w-4", syncing && "animate-spin")} />
                  {syncing ? "Memeriksa..." : "Cek Status"}
                </Button>
              </CardContent>
            </Card>
          )}
          {isPaid && (
            <Card>
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <p className="text-sm">Pembayaran sudah lunas. Kuitansi digital siap dicetak.</p>
                <Button>
                  <Link
                    href={`/pages/modules/finance/payments/detail/${payment.id}/invoice`}
                    className="inline-flex items-center gap-2"
                  >
                    <Printer className="h-4 w-4" />
                    Cetak Kuitansi
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
          <PaymentDetailStats payment={payment} />
          <PaymentItemsTable items={payment.items} />
          <PaymentMethodCard payment={payment} />
        </div>
      </div>

      {canVerify && (
        <VerifyPaymentModal
          open={verifyOpen}
          payment={payment}
          onClose={() => setVerifyOpen(false)}
          onSuccess={(message) => {
            setBanner({ type: "success", text: message });
            void reload();
          }}
        />
      )}
    </div>
  );
}