"use client";

import { useCallback, useEffect, useState } from "react";
import { regionApi } from "../_services/region-api";
import type { FeedbackBanner, Rt, Rw } from "../_types/region";

/** State RW + RT (dimuat sekaligus) dan banner umpan balik. */
export function useRegions() {
  const [rws, setRws] = useState<Rw[]>([]);
  const [rts, setRts] = useState<Rt[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);

  const notify = useCallback(
    (type: FeedbackBanner["type"], text: string) => setBanner({ type, text }),
    [],
  );

  const load = useCallback(
    async (message?: string): Promise<boolean> => {
      try {
        const [rw, rt] = await Promise.all([regionApi.listRw(), regionApi.listRt()]);
        if (rw.ok && rt.ok && Array.isArray(rw.data) && Array.isArray(rt.data)) {
          setRws(rw.data);
          setRts(rt.data);
          if (message) notify("success", message);
          return true;
        }
        notify("error", rw.message || rt.message || "Gagal memuat data wilayah.");
      } catch (error) {
        console.error("Gagal memuat data wilayah:", error);
        notify("error", "Terjadi kesalahan jaringan saat memuat data wilayah.");
      } finally {
        setLoading(false);
      }
      return false;
    },
    [notify],
  );

  const refresh = useCallback(
    (message?: string) => {
      setLoading(true);
      return load(message);
    },
    [load],
  );

  useEffect(() => {
    Promise.resolve().then(() => load());
  }, [load]);

  return { rws, rts, loading, banner, notify, refresh, dismissBanner: () => setBanner(null) };
}
