"use client";

import { useEffect, useState } from "react";
import { duesTypeApi } from "../_services/subscriptions-api";
import type { DuesTypeOption } from "../_types/subscriptions";

/** Jenis iuran (beserta RT & tarif) untuk filter dan pilihan di modal. */
export function useDuesTypeOptions() {
  const [options, setOptions] = useState<DuesTypeOption[]>([]);

  useEffect(() => {
    let cancelled = false;
    duesTypeApi
      .list()
      .then((result) => {
        if (!cancelled && result.ok && Array.isArray(result.data)) setOptions(result.data);
      })
      .catch((error) => console.error("Gagal memuat jenis iuran:", error));

    return () => {
      cancelled = true;
    };
  }, []);

  return options;
}
