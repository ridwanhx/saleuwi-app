"use client";

import { useEffect, useRef, useState } from "react";
import { kkApi } from "../_services/kk-api";
import type { RtOption } from "../_types/civil-registry";

/** Muat daftar RT sekali, saat form pertama kali dibuka. */
export function useRtOptions(enabled: boolean) {
  const [options, setOptions] = useState<RtOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    if (!enabled || loaded.current) return;
    loaded.current = true;
    setLoading(true);
    setError(null);

    kkApi
      .rtOptions()
      .then((result) => {
        if (result.ok && Array.isArray(result.data)) {
          setOptions(result.data);
        } else {
          loaded.current = false; // coba lagi saat form dibuka berikutnya
          setError(result.message || "Gagal memuat daftar RT.");
        }
      })
      .catch((err) => {
        console.error("Gagal memuat daftar RT:", err);
        loaded.current = false;
        setError("Terjadi kesalahan jaringan saat memuat daftar RT.");
      })
      .finally(() => setLoading(false));
  }, [enabled]);

  return { options, loading, error };
}
