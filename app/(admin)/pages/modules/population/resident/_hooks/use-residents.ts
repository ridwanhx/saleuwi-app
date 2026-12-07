"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { residentApi } from "../_services/resident-api";
import type { FeedbackBanner, Resident, ResidentKkGroup, ResidentListParams } from "../_types/resident";

/** State daftar warga untuk satu halaman hasil (server-side paging) + banner umpan balik. */
export function useResidents(params: ResidentListParams) {
  const [residents, setResidents] = useState<Resident[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);
  const latestRequest = useRef(0);

  const notify = useCallback(
    (type: FeedbackBanner["type"], text: string) => setBanner({ type, text }),
    [],
  );

  /** @returns true bila data berhasil dimuat. */
  const refresh = useCallback(
    async (isRefresh = false): Promise<boolean> => {
      const requestId = ++latestRequest.current;
      setLoading(true);
      try {
        const result = await residentApi.list(params);
        if (requestId !== latestRequest.current) return false; // respons usang (filter sudah berubah)

        if (result.ok && Array.isArray(result.data)) {
          setResidents(result.data);
          setTotal(result.meta?.total ?? result.data.length);
          if (isRefresh) notify("success", "Data warga berhasil diperbarui.");
          return true;
        }
        notify(
          "error",
          result.message ||
            (isRefresh ? "Gagal memperbarui data warga." : "Gagal memuat data warga."),
        );
      } catch (error) {
        if (requestId !== latestRequest.current) return false;
        console.error("Gagal memuat data warga:", error);
        notify(
          "error",
          isRefresh
            ? "Terjadi kesalahan saat memuat ulang data."
            : "Terjadi kesalahan jaringan saat memuat data warga.",
        );
      } finally {
        if (requestId === latestRequest.current) setLoading(false);
      }
      return false;
    },
    [params, notify],
  );

  useEffect(() => {
    refresh(false);
  }, [refresh]);

  return {
    residents,
    total,
    loading,
    banner,
    notify,
    dismissBanner: () => setBanner(null),
    refresh,
  };
}

export function useGroupedResidents(params: ResidentListParams) {
  const [groups, setGroups] = useState<ResidentKkGroup[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);
  const latestRequest = useRef(0);

  const notify = useCallback(
    (type: FeedbackBanner["type"], text: string) => setBanner({ type, text }),
    [],
  );

  const refresh = useCallback(
    async (isRefresh = false): Promise<boolean> => {
      const requestId = ++latestRequest.current;
      setLoading(true);
      try {
        const result = await residentApi.listGrouped(params);
        if (requestId !== latestRequest.current) return false;

        if (result.ok && Array.isArray(result.data)) {
          setGroups(result.data);
          setTotal(result.meta?.total ?? result.data.length);
          if (isRefresh) notify("success", "Data warga berhasil diperbarui.");
          return true;
        }
        notify(
          "error",
          result.message ||
            (isRefresh ? "Gagal memperbarui data warga." : "Gagal memuat data warga."),
        );
      } catch (error) {
        if (requestId !== latestRequest.current) return false;
        console.error("Gagal memuat data warga:", error);
        notify(
          "error",
          isRefresh
            ? "Terjadi kesalahan saat memuat ulang data."
            : "Terjadi kesalahan jaringan saat memuat data warga.",
        );
      } finally {
        if (requestId === latestRequest.current) setLoading(false);
      }
      return false;
    },
    [params, notify],
  );

  useEffect(() => {
    refresh(false);
  }, [refresh]);

  return {
    groups,
    total,
    loading,
    banner,
    notify,
    dismissBanner: () => setBanner(null),
    refresh,
  };
}