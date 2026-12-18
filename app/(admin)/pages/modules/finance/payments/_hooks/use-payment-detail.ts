"use client";

import { useCallback, useEffect, useState } from "react";
import { paymentApi } from "../_services/payment-api";
import type { PaymentDetail } from "../_types/payment";

export function usePaymentDetail(id: string) {
  const [payment, setPayment] = useState<PaymentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await paymentApi.getById(id);
      if (result.ok && result.data) setPayment(result.data);
      else setError(result.message || "Gagal memuat detail pembayaran.");
    } catch (err) {
      console.error("Gagal memuat detail pembayaran:", err);
      setError("Terjadi kesalahan jaringan saat memuat detail pembayaran.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { payment, loading, error, reload };
}
