"use client";

import { useEffect, useMemo, useState } from "react";
import { RESIDENT_PAGE_SIZE } from "../_constants/resident";
import type { ResidentListParams, StatusFilterId } from "../_types/resident";

const SEARCH_DEBOUNCE_MS = 300;

/** Pencarian + filter status + halaman. Filter dijalankan server, jadi hasilnya berupa `params` untuk useResidents. */
export function useResidentFilters() {
  const [query, setQueryState] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilterState] = useState<StatusFilterId>("ALL");
  const [page, setPage] = useState(1);

  // Ketikan ditunda agar tidak memanggil API di setiap huruf; halaman kembali ke 1 saat kata kunci berubah.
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
      page,
      pageSize: RESIDENT_PAGE_SIZE,
    }),
    [search, statusFilter, page],
  );

  return {
    query,
    statusFilter,
    hasActiveFilter: Boolean(query.trim()) || statusFilter !== "ALL",
    params,
    page,
    pageSize: RESIDENT_PAGE_SIZE,
    setPage,
    setQuery: setQueryState,
    setStatusFilter: (value: StatusFilterId) => {
      setStatusFilterState(value);
      setPage(1);
    },
    reset: () => {
      setQueryState("");
      setSearch("");
      setStatusFilterState("ALL");
      setPage(1);
    },
  };
}
