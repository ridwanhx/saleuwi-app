"use client";

import { useState } from "react";
import { PAYMENT_PAGE_SIZE } from "../_constants/payment";
import type { StatusFilterId } from "../_types/payment";

/** Filter status + halaman; pagination dikerjakan server (meta.total dari API). */
export function usePaymentFilters() {
  const [statusFilter, setStatusFilterState] = useState<StatusFilterId>("ALL");
  const [page, setPage] = useState(1);

  return {
    statusFilter,
    page,
    pageSize: PAYMENT_PAGE_SIZE,
    hasActiveFilter: statusFilter !== "ALL",
    setPage,
    setStatusFilter: (value: StatusFilterId) => {
      setStatusFilterState(value);
      setPage(1);
    },
    reset: () => {
      setStatusFilterState("ALL");
      setPage(1);
    },
  };
}

export type PaymentFilters = ReturnType<typeof usePaymentFilters>;
