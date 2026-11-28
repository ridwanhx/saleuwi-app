"use client";

import { useEffect, useState } from "react";
import { KK_PAGE_SIZE, SEARCH_DEBOUNCE_MS } from "../_constants/civil-registry";
import type { StatusFilterId } from "../_types/civil-registry";

/** Pencarian (debounce) + filter status + halaman aktif. Pagination dilakukan di server. */
export function useKkFilters() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilterState] = useState<StatusFilterId>("ALL");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  return {
    query,
    /** Nilai query yang sudah di-debounce; dipakai untuk request ke API. */
    search,
    statusFilter,
    hasActiveFilter: Boolean(query.trim()) || statusFilter !== "ALL",
    page,
    pageSize: KK_PAGE_SIZE,
    setPage,
    setQuery,
    setStatusFilter: (value: StatusFilterId) => {
      setStatusFilterState(value);
      setPage(1);
    },
    reset: () => {
      setQuery("");
      setSearch("");
      setStatusFilterState("ALL");
      setPage(1);
    },
  };
}
