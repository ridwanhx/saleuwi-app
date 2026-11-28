"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { kkApi } from "../_services/kk-api";
import type {
  FeedbackBanner,
  KartuKeluarga,
  StatusFilterId,
} from "../_types/civil-registry";

type Params = {
  search: string;
  status: StatusFilterId;
  page: number;
  pageSize: number;
};

/** State daftar KK (satu halaman dari server) + mutasinya (fetch, aktifkan kembali). */
export function useKartuKeluarga({ search, status, page, pageSize }: Params) {
  const [items, setItems] = useState<KartuKeluarga[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const latestRequest = useRef(0);

  const notify = useCallback(
    (type: FeedbackBanner["type"], text: string) => setBanner({ type, text }),
    [],
  );

  const patchItem = useCallback(
    (id: string, patch: Partial<KartuKeluarga>) =>
      setItems((prev) =>
        prev.map((kk) => (kk.id === id ? { ...kk, ...patch } : kk)),
      ),
    [],
  );

  /** @returns true bila data berhasil dimuat. */
  const refresh = useCallback(
    async (isRefresh = false): Promise<boolean> => {
      const requestId = ++latestRequest.current;
      const isStale = () => requestId !== latestRequest.current;
      setLoading(true);
      try {
        const result = await kkApi.list({ page, pageSize, search, status });
        if (isStale()) return false; // respons lama, abaikan
        if (result.ok && Array.isArray(result.data)) {
          setItems(result.data);
          setTotal(result.meta?.total ?? result.data.length);
          if (isRefresh)
            notify("success", "Data kartu keluarga berhasil diperbarui.");
          return true;
        }
        notify(
          "error",
          result.message ||
            (isRefresh
              ? "Gagal memperbarui data kartu keluarga."
              : "Gagal memuat data kartu keluarga."),
        );
      } catch (error) {
        if (isStale()) return false;
        console.error("Gagal memuat data kartu keluarga:", error);
        notify(
          "error",
          isRefresh
            ? "Terjadi kesalahan saat memuat ulang data."
            : "Terjadi kesalahan jaringan saat memuat data kartu keluarga.",
        );
      } finally {
        if (!isStale()) setLoading(false);
      }
      return false;
    },
    [page, pageSize, search, status, notify],
  );

  useEffect(() => {
    refresh(false);
  }, [refresh]);

  /** Optimistic update; rollback bila API gagal. @returns true bila berhasil. */
  const reactivate = async (id: string): Promise<boolean> => {
    const target = items.find((kk) => kk.id === id);
    if (!target) return false;

    const previous = target.status;
    setUpdatingStatusId(id);
    patchItem(id, { status: "AKTIF" });

    try {
      const result = await kkApi.reactivate(id);
      if (!result.ok) {
        patchItem(id, { status: previous });
        notify(
          "error",
          result.message || "Gagal mengaktifkan kembali kartu keluarga.",
        );
        return false;
      }
      notify("success", "Kartu keluarga berhasil diaktifkan kembali.");
      return true;
    } catch (error) {
      console.error("Gagal mengaktifkan kartu keluarga:", error);
      patchItem(id, { status: previous });
      notify(
        "error",
        "Terjadi kesalahan jaringan saat mengaktifkan kartu keluarga.",
      );
      return false;
    } finally {
      setUpdatingStatusId(null);
    }
  };

  return {
    items,
    total,
    loading,
    banner,
    updatingStatusId,
    notify,
    dismissBanner: () => setBanner(null),
    refresh,
    reactivate,
  };
}
