"use client";

import { useCallback, useEffect, useState } from "react";
import { paymentApi } from "../_services/payment-api";
import type { StatusFilterId } from "../_types/payment";

const STAT_STATUSES: StatusFilterId[] = ["ALL", "PENDING", "BERHASIL", "GAGAL"];

/** Total per status diambil dari meta.total API (pageSize 1), bukan dihitung dari halaman aktif. */
export function usePaymentStats() {
  const [counts, setCounts] = useState<Partial<Record<StatusFilterId, number>>>({});

  const reload = useCallback(async () => {
    try {
      const results = await Promise.all(
        STAT_STATUSES.map((status) => paymentApi.list({ status, page: 1, pageSize: 1 })),
      );
      setCounts(
        Object.fromEntries(STAT_STATUSES.map((status, i) => [status, results[i].meta?.total ?? 0])),
      );
    } catch (error) {
      console.error("Gagal memuat statistik pembayaran:", error);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { counts, reload };
}
