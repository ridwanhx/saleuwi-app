"use client";

import { useEffect, useState } from "react";
import type { ApiResult } from "../_services/subscriptions-api";
import type { ListQuery } from "../_types/subscriptions";

/**
 * Jumlah data per status untuk kartu statistik. API hanya mengembalikan satu halaman,
 * jadi hitungan diambil dari `meta.total` (pageSize=1) per status. Ubah `version` untuk memuat ulang.
 */
export function useStatusCounts(
  list: (query: ListQuery) => Promise<ApiResult<unknown[]>>,
  base: ListQuery,
  statuses: readonly string[],
  version: number,
) {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      statuses.map(
        async (status) =>
          [status, (await list({ ...base, status, pageSize: 1 })).meta?.total ?? 0] as const,
      ),
    )
      .then((entries) => {
        if (!cancelled) setCounts(Object.fromEntries(entries));
      })
      .catch((error) => console.error("Gagal memuat statistik:", error));

    return () => {
      cancelled = true;
    };
  }, [list, base, statuses, version]);

  return counts;
}
