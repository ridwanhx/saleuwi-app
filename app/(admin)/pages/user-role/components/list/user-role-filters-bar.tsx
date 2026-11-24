"use client";

import type { LevelScope } from "@/app/generated/prisma/client";
import { LEVEL_SCOPE_LABELS, STATUS_PENUGASAN_FILTER } from "../../_constants/user-role";
import { StatusFilterValue } from "../../_hooks/use-user-role-filters";

interface UserRoleFiltersBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilterValue;
  onStatusFilterChange: (value: StatusFilterValue) => void;
  scopeFilter: "ALL" | LevelScope;
  onScopeFilterChange: (value: "ALL" | LevelScope) => void;
}

export function UserRoleFiltersBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  scopeFilter,
  onScopeFilterChange,
}: UserRoleFiltersBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Cari nama role, RW, atau RT..."
        className="min-w-56 rounded-md border px-3 py-1.5 text-sm"
      />

      <select
        value={statusFilter}
        onChange={(e) => onStatusFilterChange(e.target.value as StatusFilterValue)}
        className="rounded-md border px-3 py-1.5 text-sm"
      >
        {STATUS_PENUGASAN_FILTER.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        value={scopeFilter}
        onChange={(e) => onScopeFilterChange(e.target.value as "ALL" | LevelScope)}
        className="rounded-md border px-3 py-1.5 text-sm"
      >
        <option value="ALL">Semua Scope</option>
        {(Object.keys(LEVEL_SCOPE_LABELS) as LevelScope[]).map((scope) => (
          <option key={scope} value={scope}>
            {LEVEL_SCOPE_LABELS[scope]}
          </option>
        ))}
      </select>
    </div>
  );
}