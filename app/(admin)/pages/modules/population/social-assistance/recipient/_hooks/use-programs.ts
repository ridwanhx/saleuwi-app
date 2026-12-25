"use client";

import { useCallback, useEffect, useState } from "react";
import { programApi } from "../_services/social-assistance-api";
import type { FeedbackBanner, Program } from "../_types/social-assistance";

/** State daftar program bansos + mutasinya (fetch, merge hasil edit). */
export function usePrograms() {
  const [programs, setPrograms] = useState<Program[]>([]);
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
        const result = await programApi.list();
        if (result.ok && Array.isArray(result.data)) {
          setPrograms(result.data);
          if (isRefresh) notify("success", "Data program berhasil diperbarui.");
          return true;
        }
        notify(
          "error",
          result.message ||
            (isRefresh ? "Gagal memperbarui data program." : "Gagal memuat data program."),
        );
      } catch (error) {
        console.error("Gagal memuat data program bansos:", error);
        notify(
          "error",
          isRefresh
            ? "Terjadi kesalahan saat memuat ulang data."
            : "Terjadi kesalahan jaringan saat memuat data program.",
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

  const mergeProgram = (updated: Program) => {
    setPrograms((prev) => prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)));
    notify("success", "Data program berhasil diperbarui.");
  };

  return {
    programs,
    loading,
    banner,
    dismissBanner: () => setBanner(null),
    refresh,
    mergeProgram,
  };
}
