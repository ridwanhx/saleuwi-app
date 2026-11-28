"use client";

import { useCallback, useEffect, useState } from "react";
import { kkApi } from "../_services/kk-api";

/** Jumlah KK aktif/nonaktif seluruh data (bukan hanya halaman aktif), diambil dari meta.total. */
export function useKkStats() {
  const [stats, setStats] = useState({ aktif: 0, nonaktif: 0 });

  const reload = useCallback(async () => {
    try {
      const [aktif, nonaktif] = await Promise.all([
        kkApi.list({ page: 1, pageSize: 1, status: "AKTIF" }),
        kkApi.list({ page: 1, pageSize: 1, status: "NONAKTIF" }),
      ]);
      setStats({ aktif: aktif.meta?.total ?? 0, nonaktif: nonaktif.meta?.total ?? 0 });
    } catch (error) {
      console.error("Gagal memuat statistik kartu keluarga:", error);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...stats, total: stats.aktif + stats.nonaktif, reload };
}
