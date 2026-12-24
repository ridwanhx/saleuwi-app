"use client";

import { useCallback, useEffect, useState } from "react";
import { cashBookApi } from "../_services/cash-book-api";
import type { CashBook, FeedbackBanner } from "../_types/cash-book";

export function useCashBook(rtId: string, startDate: string, endDate: string) {
  const [book, setBook] = useState<CashBook | null>(null);
  const [resolvedKey, setResolvedKey] = useState<string | null>(null);
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);
  const [version, setVersion] = useState(0);

  const hasParams = Boolean(rtId && startDate && endDate);
  const requestKey = hasParams ? `${rtId}|${startDate}|${endDate}|${version}` : null;

  useEffect(() => {
    if (!requestKey) return;

    let stale = false; // abaikan respons lama bila filter sudah berganti

    cashBookApi
      .get(rtId, startDate, endDate)
      .then((result) => {
        if (stale) return;
        setBook(result.ok && result.data ? result.data : null);
        if (!result.ok) {
          setBanner({ type: "error", text: result.message || "Gagal memuat buku kas." });
        } else {
          setBanner((prev) => (prev?.type === "error" ? null : prev));
        }
        setResolvedKey(requestKey);
      })
      .catch(() => {
        if (stale) return;
        setBook(null);
        setBanner({ type: "error", text: "Terjadi kesalahan jaringan saat memuat buku kas." });
        setResolvedKey(requestKey);
      });

    return () => {
      stale = true;
    };
  }, [requestKey, rtId, startDate, endDate]);

  const loading = requestKey !== null && resolvedKey !== requestKey;
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  return {
    book: hasParams ? book : null,
    loading,
    banner,
    setBanner,
    refresh,
  };
}