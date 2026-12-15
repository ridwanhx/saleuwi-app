"use client";

import { useCallback, useEffect, useState } from "react";
import { duesTypeApi } from "../_services/dues-type-api";
import type { DuesType, FeedbackBanner } from "../_types/dues-type";

/** State daftar jenis iuran + mutasinya (fetch, hapus, merge edit). */
export function useDuesTypes() {
  const [duesTypes, setDuesTypes] = useState<DuesType[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);

  const notify = useCallback(
    (type: FeedbackBanner["type"], text: string) => setBanner({ type, text }),
    [],
  );

  /** @returns true bila data berhasil dimuat. */
  const refresh = useCallback(
    async (isRefresh = false): Promise<boolean> => {
      setLoading(true);
      try {
        const result = await duesTypeApi.list();
        if (result.ok && Array.isArray(result.data)) {
          setDuesTypes(result.data);
          if (isRefresh) notify("success", "Data jenis iuran berhasil diperbarui.");
          return true;
        }
        notify(
          "error",
          result.message ||
            (isRefresh ? "Gagal memperbarui data jenis iuran." : "Gagal memuat data jenis iuran."),
        );
      } catch (error) {
        console.error("Gagal memuat data jenis iuran:", error);
        notify(
          "error",
          isRefresh
            ? "Terjadi kesalahan saat memuat ulang data."
            : "Terjadi kesalahan jaringan saat memuat data jenis iuran.",
        );
      } finally {
        setLoading(false);
      }
      return false;
    },
    [notify],
  );

  useEffect(() => {
    refresh(false);
  }, [refresh]);

  const removeDuesType = (id: string, message: string) => {
    setDuesTypes((prev) => prev.filter((item) => item.id !== id));
    notify("success", message);
  };

  const mergeDuesType = (updated: DuesType) => {
    setDuesTypes((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    notify("success", "Data jenis iuran berhasil diperbarui.");
  };

  return {
    duesTypes,
    loading,
    banner,
    dismissBanner: () => setBanner(null),
    refresh,
    removeDuesType,
    mergeDuesType,
  };
}
