"use client";

import { useEffect, useState } from "react";
import {
  AUDIT_LOG_PAGE_SIZE,
  EMPTY_FILTERS,
  EMPTY_META,
  SEARCH_DEBOUNCE_MS,
} from "../_constants/audit-log";
import { auditLogApi } from "../_services/audit-log-api";
import type { AuditLog, AuditLogFilters } from "../_types/audit-log";
import { useDebouncedValue } from "./use-debounced-value";

/** Filter + pagination server-side: setiap perubahan query memuat ulang dari /api/audit-logs. */
export function useAuditLogs() {
  const [filters, setFilters] = useState<AuditLogFilters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [meta, setMeta] = useState(EMPTY_META);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const search = useDebouncedValue(filters.search, SEARCH_DEBOUNCE_MS);
  const { dateFrom, dateTo } = filters;

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    auditLogApi
      .list({ page, pageSize: AUDIT_LOG_PAGE_SIZE, search, dateFrom, dateTo }, controller.signal)
      .then((result) => {
        if (result.ok && result.data && result.meta) {
          setLogs(result.data);
          setMeta(result.meta);
        } else {
          setError(result.message || "Gagal memuat log aktivitas.");
        }
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        console.error("Gagal memuat log aktivitas:", err);
        setError("Terjadi kesalahan jaringan saat memuat log aktivitas.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, search, dateFrom, dateTo, reloadKey]);

  const setFilter = (key: keyof AuditLogFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return {
    logs,
    meta,
    loading,
    error,
    filters,
    hasActiveFilter: Object.values(filters).some(Boolean),
    setFilter,
    setPage,
    resetFilters: () => {
      setFilters(EMPTY_FILTERS);
      setPage(1);
    },
    refresh: () => setReloadKey((key) => key + 1),
  };
}
