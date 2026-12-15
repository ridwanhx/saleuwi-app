"use client";

import { useMemo, useState } from "react";
import { DUES_TYPE_PAGE_SIZE } from "../_constants/dues-type";
import type { DuesType, StatusFilterId } from "../_types/dues-type";
import { toDuesTypeStatus } from "../_utils/dues-type-formatters";

/** Pencarian + filter status + pagination client-side. */
export function useDuesTypeFilters(duesTypes: DuesType[]) {
  const [query, setQueryState] = useState("");
  const [statusFilter, setStatusFilterState] = useState<StatusFilterId>("ALL");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return duesTypes.filter((item) => {
      if (statusFilter !== "ALL" && toDuesTypeStatus(item.isAktif) !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return [item.kode, item.nama].some((field) => field.toLowerCase().includes(q));
    });
  }, [duesTypes, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / DUES_TYPE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const items = useMemo(() => {
    const start = (safePage - 1) * DUES_TYPE_PAGE_SIZE;
    return filtered.slice(start, start + DUES_TYPE_PAGE_SIZE);
  }, [filtered, safePage]);

  return {
    query,
    statusFilter,
    hasActiveFilter: Boolean(query.trim()) || statusFilter !== "ALL",
    items,
    page: safePage,
    pageSize: DUES_TYPE_PAGE_SIZE,
    totalPages,
    totalItems: filtered.length,
    setPage,
    setQuery: (value: string) => {
      setQueryState(value);
      setPage(1);
    },
    setStatusFilter: (value: StatusFilterId) => {
      setStatusFilterState(value);
      setPage(1);
    },
    reset: () => {
      setQueryState("");
      setStatusFilterState("ALL");
      setPage(1);
    },
  };
}
