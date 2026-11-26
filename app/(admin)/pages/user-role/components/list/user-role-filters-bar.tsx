import type { LevelScope } from "@/app/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { RefreshCcw, Search, UserSearch } from "lucide-react";
import { LEVEL_SCOPE_LABELS, STATUS_PENUGASAN_FILTER } from "../../_constants/user-role";
import type { ScopeFilterValue, StatusFilterValue } from "../../_hooks/use-user-role-filters";
import type { UserOption } from "../../_types/user-role";

type UserRoleFiltersBarProps = {
  userId: string;
  users: UserOption[];
  onUserIdChange: (value: string) => void;
  search: string;
  statusFilter: StatusFilterValue;
  scopeFilter: ScopeFilterValue;
  hasActiveFilter: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: StatusFilterValue) => void;
  onScopeChange: (value: ScopeFilterValue) => void;
  onResetFilters: () => void;
};

const userLabel = (u: UserOption) => u.namaLengkap ?? u.email ?? u.noHp ?? u.id;

export function UserRoleFiltersBar({
  userId,
  users,
  onUserIdChange,
  search,
  statusFilter,
  scopeFilter,
  hasActiveFilter,
  onSearchChange,
  onStatusChange,
  onScopeChange,
  onResetFilters,
}: UserRoleFiltersBarProps) {
  // User dari ?userId= yang tidak ada di daftar tetap ditampilkan agar select tidak salah pilih.
  const unknownUser = userId && !users.some((u) => u.id === userId);

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
        <div className="md:w-64">
          {users.length > 0 ? (
            <Select
              aria-label="Pilih user"
              value={userId}
              onChange={(e) => onUserIdChange(e.target.value)}
            >
              <option value="">Pilih user...</option>
              {unknownUser && <option value={userId}>{userId}</option>}
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {userLabel(u)}
                </option>
              ))}
            </Select>
          ) : (
            <Input
              icon={<UserSearch className="h-4 w-4" />}
              value={userId}
              onChange={(e) => onUserIdChange(e.target.value)}
              placeholder="User ID (UUID)"
            />
          )}
        </div>

        <div className="md:w-64">
          <Input
            icon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari role, RW, atau RT..."
          />
        </div>

        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as StatusFilterValue)}
        >
          {STATUS_PENUGASAN_FILTER.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by scope"
          value={scopeFilter}
          onChange={(e) => onScopeChange(e.target.value as ScopeFilterValue)}
        >
          <option value="ALL">Semua scope</option>
          {(Object.keys(LEVEL_SCOPE_LABELS) as LevelScope[]).map((scope) => (
            <option key={scope} value={scope}>
              {LEVEL_SCOPE_LABELS[scope]}
            </option>
          ))}
        </Select>
      </div>

      {hasActiveFilter && (
        <Button
          size="sm"
          variant="ghost"
          onClick={onResetFilters}
          className="justify-start lg:justify-center"
        >
          <RefreshCcw className="h-4 w-4" />
          Reset filter
        </Button>
      )}
    </div>
  );
}
