"use client";

import { useEffect, useState } from "react";
import { kkApi } from "../_services/subscriptions-api";
import type { KkOption } from "../_types/subscriptions";

type UseKkOptionsParams = {
  enabled?: boolean;
  rtId?: string;
  search?: string;
};

type FetchState = {
  key: string;
  options: KkOption[];
  error: string | null;
};

/** Daftar Kartu Keluarga aktif untuk pilihan di modal langganan iuran. */
export function useKkOptions({ enabled = true, rtId, search }: UseKkOptionsParams = {}) {
  const requestKey = `${rtId ?? ""}|${search ?? ""}`;
  const [state, setState] = useState<FetchState>({
    key: "",
    options: [],
    error: null,
  });

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    kkApi
      .list({
        status: "AKTIF", // sesuaikan dengan nilai enum StatusKk di schema.prisma
        rtId: rtId || undefined,
        search: search || undefined,
        pageSize: 100,
      })
      .then((result) => {
        if (cancelled) return;
        if (result.ok && Array.isArray(result.data)) {
          setState({ key: requestKey, options: result.data, error: null });
        } else {
          setState({
            key: requestKey,
            options: [],
            error: result.message || "Gagal memuat daftar Kartu Keluarga.",
          });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Gagal memuat Kartu Keluarga:", err);
        setState({
          key: requestKey,
          options: [],
          error: "Gagal memuat daftar Kartu Keluarga.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, rtId, search, requestKey]);

  const isCurrent = state.key === requestKey;

  return {
    options: isCurrent ? state.options : [],
    loading: enabled && !isCurrent,
    error: isCurrent ? state.error : null,
  };
}