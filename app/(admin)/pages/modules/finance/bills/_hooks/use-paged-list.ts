"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BILL_PAGE_SIZE } from "../_constants/bills";
import type { ApiResult } from "../_services/bills-api";
import type { FeedbackBanner, ListQuery } from "../_types/bills";

/** State daftar (tagihan/langganan) dari API berpaginasi + banner feedback. */
export function usePagedList<T>(
  list: (query: ListQuery) => Promise<ApiResult<T[]>>,
  query: ListQuery,
  label: string,
) {
  const [items, setItems] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);
  const latestRequest = useRef(0);

  const notify = useCallback(
    (type: FeedbackBanner["type"], text: string) => setBanner({ type, text }),
    [],
  );

  const { status, periode, jenisIuranId, search, page } = query;

  /** @returns true bila data berhasil dimuat. */
  const refresh = useCallback(
    async (isRefresh = false): Promise<boolean> => {
      const requestId = ++latestRequest.current;
      const isStale = () => requestId !== latestRequest.current; // abaikan respons filter lama
      setLoading(true);
      try {
        const result = await list({
          status,
          periode,
          jenisIuranId,
          search,
          page,
          pageSize: BILL_PAGE_SIZE,
        });
        if (isStale()) return false;
        if (result.ok && Array.isArray(result.data)) {
          setItems(result.data);
          setTotal(result.meta?.total ?? result.data.length);
          if (isRefresh) notify("success", `Data ${label} berhasil diperbarui.`);
          return true;
        }
        notify(
          "error",
          result.message ||
            (isRefresh ? `Gagal memperbarui data ${label}.` : `Gagal memuat data ${label}.`),
        );
      } catch (error) {
        if (isStale()) return false;
        console.error(`Gagal memuat data ${label}:`, error);
        notify("error", `Terjadi kesalahan jaringan saat memuat data ${label}.`);
      } finally {
        if (!isStale()) setLoading(false);
      }
      return false;
    },
    [list, status, periode, jenisIuranId, search, page, label, notify],
  );

  useEffect(() => {
    refresh(false);
  }, [refresh]);

  return {
    items,
    total,
    loading,
    banner,
    notify,
    dismissBanner: () => setBanner(null),
    refresh,
  };
}