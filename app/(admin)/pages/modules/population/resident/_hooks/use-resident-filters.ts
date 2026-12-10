"use client";

import { useEffect, useMemo, useState } from "react";
import { RESIDENT_PAGE_SIZE } from "../_constants/resident";
import type { KkStatusFilterId, ResidentListParams, StatusFilterId } from "../_types/resident";

const SEARCH_DEBOUNCE_MS = 300;

/** Pencarian + filter status warga & status KK + halaman. */
export function useResidentFilters() {
  const [query, setQueryState] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilterState] = useState<StatusFilterId>("ALL");
  const [kkStatusFilter, setKkStatusFilterState] = useState<KkStatusFilterId>("ALL");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const params = useMemo<ResidentListParams>(
    () => ({
      search: search || undefined,
      status: statusFilter === "ALL" ? undefined : statusFilter,
      kkStatus: kkStatusFilter === "ALL" ? undefined : kkStatusFilter,
      page,
      pageSize: RESIDENT_PAGE_SIZE,
    }),
    [search, statusFilter, kkStatusFilter, page],
  );

  return {
    query,
    statusFilter,
    kkStatusFilter,
    hasActiveFilter:
      Boolean(query.trim()) || statusFilter !== "ALL" || kkStatusFilter !== "ALL",
    params,
    page,
    pageSize: RESIDENT_PAGE_SIZE,
    setPage,
    setQuery: setQueryState,
    setStatusFilter: (value: StatusFilterId) => {
      setStatusFilterState(value);
      setPage(1);
    },
    setKkStatusFilter: (value: KkStatusFilterId) => {
      setKkStatusFilterState(value);
      setPage(1);
    },
    reset: () => {
      setQueryState("");
      setSearch("");
      setStatusFilterState("ALL");
      setKkStatusFilterState("ALL");
      setPage(1);
    },
  };
}