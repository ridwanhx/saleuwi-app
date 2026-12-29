"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { useMidtransSnap } from "../../_hooks/use-midtrans-snap";
import { usePaymentFilters } from "../../_hooks/use-payment-filters";
import { usePaymentStats } from "../../_hooks/use-payment-stats";
import { usePayments } from "../../_hooks/use-payments";
import type { Payment } from "../../_types/payment";
import { CreatePaymentModal } from "../modals/create-payment-modal";
import { VerifyPaymentModal } from "../modals/verify-payment-modal";
import { PaymentFeedbackBanner } from "./payment-feedback-banner";
import { PaymentFiltersBar } from "./payment-filters-bar";
import { PaymentListHeader } from "./payment-list-header";
import { PaymentPagination } from "./payment-pagination";
import { PaymentStatsGrid } from "./payment-stats-grid";
import { PaymentTable } from "./payment-table";

type PaymentListViewProps = {
  canCreate?: boolean;
  canVerify?: boolean;
};

/** Komposisi halaman pembayaran warga: state & logika ada di _hooks, tampilan di komponen anak. */
export function PaymentListView({
  canCreate = false,
  canVerify = false
}: PaymentListViewProps) {
  const filters = usePaymentFilters();
  const data = usePayments(filters);
  const stats = usePaymentStats();
  const { pay } = useMidtransSnap();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [verifying, setVerifying] = useState<Payment | null>(null);

  const totalPages = Math.max(1, Math.ceil(data.total / filters.pageSize));

  const handleRefresh = () => Promise.all([data.refresh(true), stats.reload()]);

  const handleMutated = (message: string) => {
    data.notify("success", message);
    void Promise.all([data.refresh(), stats.reload()]);
  };

  const handlePay = (payment: Payment) => {
    const snapToken = payment.midtrans?.qrUrl?.split("/").filter(Boolean).pop();
    if (!snapToken) {
      data.notify("error", "Token pembayaran Midtrans tidak ditemukan.");
      return;
    }

    pay(snapToken, {
      onSuccess: () => {
        data.notify("success", "Pembayaran berhasil! Memperbarui status pembayaran...");
        void Promise.all([data.refresh(true), stats.reload()]);
        window.setTimeout(() => {
          void Promise.all([data.refresh(true), stats.reload()]);
        }, 2500);
      },
      onPending: () => {
        data.notify("success", "Pembayaran sedang menunggu penyelesaian.");
        void Promise.all([data.refresh(true), stats.reload()]);
      },
      onError: () => {
        data.notify("error", "Pembayaran gagal. Silakan coba lagi.");
      },
    });
  };

  return (
    <div className="space-y-6">
      <PaymentListHeader
        loading={data.loading}
        canCreate={canCreate}
        onRefresh={handleRefresh}
        onCreate={() => setIsCreateOpen(true)}
      />

      <PaymentStatsGrid counts={stats.counts} />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <PaymentFiltersBar
            statusFilter={filters.statusFilter}
            metodeFilter={filters.metodeFilter}
            periode={filters.periode}
            search={filters.search}
            hasActiveFilter={filters.hasActiveFilter}
            onStatusChange={filters.setStatusFilter}
            onMetodeChange={filters.setMetodeFilter}
            onPeriodeChange={filters.setPeriode}
            onSearchChange={filters.setSearch}
            onResetFilters={filters.reset}
          />

          <PaymentFeedbackBanner banner={data.banner} onDismiss={data.dismissBanner} />
        </CardContent>

        <CardContent className="p-0">
          <PaymentTable
            payments={data.payments}
            loading={data.loading}
            hasActiveFilter={filters.hasActiveFilter}
            canVerify={canVerify}
            onVerify={setVerifying}
            onPay={handlePay}
            onResetFilters={filters.reset}
          />
        </CardContent>

        {!data.loading && (
          <PaymentPagination
            page={filters.page}
            pageSize={filters.pageSize}
            totalItems={data.total}
            totalPages={totalPages}
            onPageChange={filters.setPage}
          />
        )}
      </Card>

      {canCreate && (
        <CreatePaymentModal
          open={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onSuccess={handleMutated}
        />
      )}
      {canVerify && (
        <VerifyPaymentModal
          open={Boolean(verifying)}
          payment={verifying}
          onClose={() => setVerifying(null)}
          onSuccess={handleMutated}
        />
      )}
    </div>
  );
}