"use client";

import { useCallback, useEffect, useState } from "react";
import { paymentApi } from "../_services/payment-api";
import type { FeedbackBanner, Payment } from "../_types/payment";
import type { PaymentFilters } from "./use-payment-filters";

/** State daftar pembayaran halaman aktif (fetch ulang otomatis saat filter/halaman berubah). */
export function usePayments({
  statusFilter,
  metodeFilter,
  periode,
  search,
  page,
  pageSize,
}: PaymentFilters) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);

  const notify = useCallback(
    (type: FeedbackBanner["type"], text: string) => setBanner({ type, text }),
    [],
  );

  /** @returns true bila data berhasil dimuat. */
  const refresh = useCallback(
    async (isRefresh = false): Promise<boolean> => {
      setLoading(true);
      try {
        const result = await paymentApi.list({
          status: statusFilter,
          metode: metodeFilter,
          periode,
          search,
          page,
          pageSize,
        });
        if (result.ok && Array.isArray(result.data)) {
          setPayments(result.data);
          setTotal(result.meta?.total ?? result.data.length);
          if (isRefresh) notify("success", "Data pembayaran berhasil diperbarui.");
          return true;
        }
        notify(
          "error",
          result.message ||
            (isRefresh ? "Gagal memperbarui data pembayaran." : "Gagal memuat data pembayaran."),
        );
      } catch (error) {
        console.error("Gagal memuat data pembayaran:", error);
        notify(
          "error",
          isRefresh
            ? "Terjadi kesalahan saat memuat ulang data."
            : "Terjadi kesalahan jaringan saat memuat data pembayaran.",
        );
      } finally {
        setLoading(false);
      }
      return false;
    },
    [statusFilter, metodeFilter, periode, search, page, pageSize, notify],
  );

  useEffect(() => {
    refresh(false);
  }, [refresh]);

  return { payments, total, loading, banner, dismissBanner: () => setBanner(null), notify, refresh };
}