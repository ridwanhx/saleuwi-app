"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RECIPIENT_PAGE_SIZE } from "../_constants/social-assistance";
import { recipientApi } from "../_services/social-assistance-api";
import type {
  FeedbackBanner,
  Recipient,
  RecipientStatus,
  StatusFilterId,
} from "../_types/social-assistance";

/** Daftar penerima: filter & pagination dilakukan di server, jadi fetch ulang tiap filter berubah. */
export function useRecipients() {
  const [items, setItems] = useState<Recipient[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [query, setQueryState] = useState("");
  const [search, setSearch] = useState(""); // query yang sudah di-debounce
  const [programId, setProgramIdState] = useState("ALL");
  const [statusFilter, setStatusFilterState] = useState<StatusFilterId>("ALL");

  const requestId = useRef(0); // buang response lama yang datang terlambat

  const notify = useCallback(
    (type: FeedbackBanner["type"], text: string) => setBanner({ type, text }),
    [],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  /** @returns true bila data berhasil dimuat. */
  const refresh = useCallback(
    async (isRefresh = false): Promise<boolean> => {
      const id = ++requestId.current;
      setLoading(true);
      try {
        const result = await recipientApi.list({
          page,
          pageSize: RECIPIENT_PAGE_SIZE,
          search: search || undefined,
          programBansosId: programId === "ALL" ? undefined : programId,
          status: statusFilter === "ALL" ? undefined : statusFilter,
        });
        if (id !== requestId.current) return false;

        if (result.ok && Array.isArray(result.data)) {
          setItems(result.data);
          setTotalItems(result.meta?.total ?? result.data.length);
          if (isRefresh) notify("success", "Data penerima bansos berhasil diperbarui.");
          return true;
        }
        notify(
          "error",
          result.message ||
            (isRefresh ? "Gagal memperbarui data penerima." : "Gagal memuat data penerima."),
        );
      } catch (error) {
        console.error("Gagal memuat data penerima bansos:", error);
        if (id === requestId.current) {
          notify(
            "error",
            isRefresh
              ? "Terjadi kesalahan saat memuat ulang data."
              : "Terjadi kesalahan jaringan saat memuat data penerima.",
          );
        }
      } finally {
        if (id === requestId.current) setLoading(false);
      }
      return false;
    },
    [page, search, programId, statusFilter, notify],
  );

  useEffect(() => {
    refresh(false);
  }, [refresh]);

  const patchItem = (id: string, patch: Partial<Recipient>) =>
    setItems((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  /** Optimistic update; rollback bila API gagal. */
  const changeStatus = async (id: string, next: RecipientStatus) => {
    const target = items.find((r) => r.id === id);
    if (!target) return;

    const previous = target.status;
    if (String(previous).toUpperCase() === next) return;

    setUpdatingStatusId(id);
    patchItem(id, { status: next });

    try {
      const result = await recipientApi.update(id, { status: next });
      if (!result.ok) {
        patchItem(id, { status: previous });
        notify("error", result.message || "Gagal memperbarui status penerima.");
        return;
      }
      notify("success", `Status penerima berhasil diubah menjadi ${result.data?.status ?? next}.`);
    } catch (error) {
      console.error("Gagal mengubah status penerima:", error);
      patchItem(id, { status: previous });
      notify("error", "Terjadi kesalahan jaringan saat mengubah status penerima.");
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const resetPage = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  return {
    items,
    loading,
    banner,
    updatingStatusId,
    dismissBanner: () => setBanner(null),
    refresh,
    changeStatus,

    query,
    programId,
    statusFilter,
    hasActiveFilter: Boolean(query.trim()) || programId !== "ALL" || statusFilter !== "ALL",
    setQuery: setQueryState,
    setProgramId: resetPage(setProgramIdState),
    setStatusFilter: resetPage(setStatusFilterState),
    reset: () => {
      setQueryState("");
      setSearch("");
      setProgramIdState("ALL");
      setStatusFilterState("ALL");
      setPage(1);
    },

    page,
    pageSize: RECIPIENT_PAGE_SIZE,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / RECIPIENT_PAGE_SIZE)),
    setPage,
  };
}
