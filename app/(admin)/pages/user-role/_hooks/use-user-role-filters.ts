"use client";

import { useMemo, useState } from "react";
import type { LevelScope } from "@/app/generated/prisma/client";
import { USER_ROLE_PAGE_SIZE } from "../_constants/user-role";
import type { UserRoleItem } from "../_types/user-role";

export type StatusFilterValue = "ALL" | "ACTIVE" | "INACTIVE";
export type ScopeFilterValue = "ALL" | LevelScope;

/** Pencarian + filter status/scope + pagination client-side. */
export function useUserRoleFilters(items: UserRoleItem[]) {
  const [search, setSearchState] = useState("");
  const [statusFilter, setStatusFilterState] = useState<StatusFilterValue>("ALL");
  const [scopeFilter, setScopeFilterState] = useState<ScopeFilterValue>("ALL");
  const [page, setPage] = useState(1);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();

    return items.filter((item) => {
      if (statusFilter === "ACTIVE" && !item.isAktif) return false;
      if (statusFilter === "INACTIVE" && item.isAktif) return false;
      if (scopeFilter !== "ALL" && item.role.levelScope !== scopeFilter) return false;
      if (!q) return true;

      const roleName = (item.role.nama ?? item.role.kode ?? "").toLowerCase();
      const rwText = (item.rw?.kode ?? item.rw?.nama ?? "").toLowerCase();
      const rtText = item.rt ? `rt ${item.rt.nomor}` : "";
      return [roleName, rwText, rtText].some((text) => text.includes(q));
    });
  }, [items, search, statusFilter, scopeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / USER_ROLE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(() => {
    const start = (safePage - 1) * USER_ROLE_PAGE_SIZE;
    return filteredItems.slice(start, start + USER_ROLE_PAGE_SIZE);
  }, [filteredItems, safePage]);

  return {
    search,
    statusFilter,
    scopeFilter,
    hasActiveFilter:
      Boolean(search.trim()) || statusFilter !== "ALL" || scopeFilter !== "ALL",
    filteredItems,
    items: pageItems,
    page: safePage,
    pageSize: USER_ROLE_PAGE_SIZE,
    totalPages,
    totalItems: filteredItems.length,
    setPage,
    setSearch: (value: string) => {
      setSearchState(value);
      setPage(1);
    },
    setStatusFilter: (value: StatusFilterValue) => {
      setStatusFilterState(value);
      setPage(1);
    },
    setScopeFilter: (value: ScopeFilterValue) => {
      setScopeFilterState(value);
      setPage(1);
    },
    reset: () => {
      setSearchState("");
      setStatusFilterState("ALL");
      setScopeFilterState("ALL");
      setPage(1);
    },
  };
}
