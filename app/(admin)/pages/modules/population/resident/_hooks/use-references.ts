"use client";

import { useCallback, useEffect, useState } from "react";
import { referenceApi } from "../_services/resident-api";
import type { ReferencesState } from "../_types/resident";

const EMPTY: ReferencesState = { agama: [], pendidikan: [], pekerjaan: [], error: null };

/** Pilihan agama, pendidikan, dan pekerjaan untuk form warga. `reload` dipakai saat data masih kosong. */
export function useReferences() {
  const [references, setReferences] = useState<ReferencesState>(EMPTY);

  const reload = useCallback(async () => {
    try {
      const result = await referenceApi.get();
      if (result.ok && result.data) {
        setReferences({ ...result.data, error: null });
        return;
      }
      setReferences((prev) => ({
        ...prev,
        error: result.message || "Gagal memuat data referensi (agama, pendidikan, pekerjaan).",
      }));
    } catch (error) {
      console.error("Gagal memuat data referensi:", error);
      setReferences((prev) => ({
        ...prev,
        error: "Terjadi kesalahan jaringan saat memuat data referensi.",
      }));
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { references, reload };
}
