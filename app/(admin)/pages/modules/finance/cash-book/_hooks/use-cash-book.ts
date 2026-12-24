"use client";

import { useCallback, useEffect, useState } from "react";
import { cashBookApi } from "../_services/cash-book-api";
import type { CashBook, FeedbackBanner } from "../_types/cash-book";

export function useCashBook(rtId: string, startDate: string, endDate: string) {
  const [book, setBook] = useState<CashBook | null>(null);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let stale = false; // abaikan respons lama bila filter sudah berganti
    async function load() {
      if (!rtId || !startDate || !endDate) {
        setBook(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      const result = await cashBookApi.get(rtId, startDate, endDate);
      if (stale) return;
      setBook(result.ok && result.data ? result.data : null);
      if (!result.ok) setBanner({ type: "error", text: result.message || "Gagal memuat buku kas." });
      else setBanner((prev) => (prev?.type === "error" ? null : prev));
      setLoading(false);
    }
    load();
    return () => {
      stale = true;
    };
  }, [rtId, startDate, endDate, version]);

  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  return { book, loading, banner, setBanner, refresh };
}
