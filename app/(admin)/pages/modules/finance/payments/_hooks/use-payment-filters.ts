"use client";

import { useState } from "react";
import { PAYMENT_PAGE_SIZE } from "../_constants/payment";
import type { StatusFilterId } from "../_types/payment";

/** Filter pencarian, periode, metode, status + halaman (pagination di server). */
export function usePaymentFilters() {
  const [statusFilter, setStatusFilterState] = useState<StatusFilterId>("ALL");
  const [metodeFilter, setMetodeFilterState] = useState<string>("ALL");
  const [periode, setPeriodeState] = useState<string>("");
  const [search, setSearchState] = useState<string>("");
  const [page, setPage] = useState(1);

  return {
    statusFilter,
    metodeFilter,
    periode,
    search,
    page,
    pageSize: PAYMENT_PAGE_SIZE,
    hasActiveFilter:
      statusFilter !== "ALL" ||
      metodeFilter !== "ALL" ||
      Boolean(periode) ||
      Boolean(search.trim()),
    setPage,
    setStatusFilter: (value: StatusFilterId) => {
      setStatusFilterState(value);
      setPage(1);
    },
    setMetodeFilter: (value: string) => {
      setMetodeFilterState(value);
      setPage(1);
    },
    setPeriode: (value: string) => {
      setPeriodeState(value);
      setPage(1);
    },
    setSearch: (value: string) => {
      setSearchState(value);
      setPage(1);
    },
    reset: () => {
      setStatusFilterState("ALL");
      setMetodeFilterState("ALL");
      setPeriodeState("");
      setSearchState("");
      setPage(1);
    },
  };
}

export type PaymentFilters = ReturnType<typeof usePaymentFilters>;