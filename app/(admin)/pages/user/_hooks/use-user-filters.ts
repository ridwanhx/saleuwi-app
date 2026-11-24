"use client";

import { useMemo, useState } from "react";
import { USER_PAGE_SIZE } from "../_constants/user";
import type { StatusFilterId, User } from "../_types/user";
import { normalizeUserStatus } from "../_utils/user-formatters";

/** Pencarian + filter status + pagination client-side. */
export function useUserFilters(users: User[]) {
  const [query, setQueryState] = useState("");
  const [statusFilter, setStatusFilterState] = useState<StatusFilterId>("ALL");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return users.filter((user) => {
      if (
        statusFilter !== "ALL" &&
        normalizeUserStatus(user.status) !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return [user.nik, user.email, user.noHp, user.wargaId].some((field) =>
        (field ?? "").toLowerCase().includes(q),
      );
    });
  }, [users, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / USER_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const items = useMemo(() => {
    const start = (safePage - 1) * USER_PAGE_SIZE;
    return filtered.slice(start, start + USER_PAGE_SIZE);
  }, [filtered, safePage]);

  return {
    query,
    statusFilter,
    hasActiveFilter: Boolean(query.trim()) || statusFilter !== "ALL",
    items,
    page: safePage,
    pageSize: USER_PAGE_SIZE,
    totalPages,
    totalItems: filtered.length,
    setPage,
    setQuery: (value: string) => {
      setQueryState(value);
      setPage(1);
    },
    setStatusFilter: (value: StatusFilterId) => {
      setStatusFilterState(value);
      setPage(1);
    },
    reset: () => {
      setQueryState("");
      setStatusFilterState("ALL");
      setPage(1);
    },
  };
}
