import { useCallback, useEffect, useMemo, useState } from "react";
import type { ListQuery } from "../_types/bills";

export function useListFilters() {
  const [status, setStatusState] = useState("ALL");
  const [periode, setPeriodeState] = useState("");
  const [jenisIuranId, setJenisIuranIdState] = useState("");
  const [search, setSearchState] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const setStatus = useCallback((value: string) => {
    setStatusState(value);
    setPage(1);
  }, []);

  const setPeriode = useCallback((value: string) => {
    setPeriodeState(value);
    setPage(1);
  }, []);

  const setJenisIuran = useCallback((value: string) => {
    setJenisIuranIdState(value);
    setPage(1);
  }, []);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setPage(1);
  }, []);

  const reset = useCallback(() => {
    setStatusState("ALL");
    setPeriodeState("");
    setJenisIuranIdState("");
    setSearchState("");
    setDebouncedSearch("");
    setPage(1);
  }, []);

  const query = useMemo<ListQuery>(
    () => ({
      status: status === "ALL" ? undefined : status,
      periode: periode || undefined,
      jenisIuranId: jenisIuranId || undefined,
      search: debouncedSearch || undefined,
      page,
    }),
    [status, periode, jenisIuranId, debouncedSearch, page],
  );

  const hasActiveFilter = Boolean(
    status !== "ALL" || periode || jenisIuranId || debouncedSearch,
  );

  return {
    query,
    status,
    periode,
    jenisIuranId,
    search,
    page,
    hasActiveFilter,
    setPage,
    setStatus,
    setPeriode,
    setJenisIuran,
    setSearch,
    reset,
  };
}