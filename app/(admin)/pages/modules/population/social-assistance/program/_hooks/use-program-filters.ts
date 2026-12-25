"use client";

import { useMemo, useState } from "react";
import type { Program } from "../_types/social-assistance";

export type ProgramStatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

/** Pencarian & filter status client-side; daftar program kecil dan tidak dipaginasi oleh API. */
export function useProgramFilters(programs: Program[]) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProgramStatusFilter>("ALL");

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return programs.filter((p) => {
      if (statusFilter === "ACTIVE" && !p.isAktif) return false;
      if (statusFilter === "INACTIVE" && p.isAktif) return false;
      if (!q) return true;
      return [p.nama, p.penyelenggara].some((field) => (field ?? "").toLowerCase().includes(q));
    });
  }, [programs, query, statusFilter]);

  return {
    query,
    statusFilter,
    items,
    hasActiveFilter: Boolean(query.trim()) || statusFilter !== "ALL",
    setQuery,
    setStatusFilter,
    reset: () => {
      setQuery("");
      setStatusFilter("ALL");
    },
  };
}