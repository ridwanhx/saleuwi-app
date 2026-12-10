"use client";

import { useMemo, useState } from "react";
import type { Program } from "../_types/social-assistance";

/** Pencarian client-side; daftar program kecil dan tidak dipaginasi oleh API. */
export function useProgramFilters(programs: Program[]) {
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return programs;
    return programs.filter((p) =>
      [p.nama, p.penyelenggara].some((field) => (field ?? "").toLowerCase().includes(q)),
    );
  }, [programs, query]);

  return {
    query,
    items,
    hasActiveFilter: Boolean(query.trim()),
    setQuery,
    reset: () => setQuery(""),
  };
}
