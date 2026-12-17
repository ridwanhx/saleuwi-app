"use client";

import { useMemo, useState } from "react";
import type { ListQuery } from "../_types/bills";

/** Filter + halaman. Data difilter & dipaginasi di server (API membatasi 100 data/halaman). */
export function useListFilters() {
  const [status, setStatusState] = useState("ALL");
  const [periode, setPeriodeState] = useState("");
  const [jenisIuranId, setJenisIuranState] = useState("");
  const [page, setPage] = useState(1);

  const query = useMemo<ListQuery>(
    () => ({
      status: status === "ALL" ? undefined : status,
      periode: periode || undefined,
      jenisIuranId: jenisIuranId || undefined,
      page,
    }),
    [status, periode, jenisIuranId, page],
  );

  const withPageReset =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  return {
    query,
    status,
    periode,
    jenisIuranId,
    page,
    hasActiveFilter: status !== "ALL" || Boolean(periode) || Boolean(jenisIuranId),
    setPage,
    setStatus: withPageReset(setStatusState),
    setPeriode: withPageReset(setPeriodeState),
    setJenisIuran: withPageReset(setJenisIuranState),
    reset: () => {
      setStatusState("ALL");
      setPeriodeState("");
      setJenisIuranState("");
      setPage(1);
    },
  };
}
