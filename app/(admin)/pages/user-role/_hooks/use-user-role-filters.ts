"use client";

import { useMemo, useState } from "react";
import { LevelScope } from "@/app/generated/prisma/client";
import { UserRoleItem } from "../_types/user-role";

export type StatusFilterValue = "ALL" | "ACTIVE" | "INACTIVE";

export function useUserRoleFilters(items: UserRoleItem[]) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("ALL");
  const [scopeFilter, setScopeFilter] = useState<"ALL" | LevelScope>("ALL");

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

      return (
        roleName.includes(q) ||
        rwText.includes(q) ||
        rtText.includes(q)
      );
    });
  }, [items, search, statusFilter, scopeFilter]);

  return {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    scopeFilter,
    setScopeFilter,
    filteredItems,
  };
}