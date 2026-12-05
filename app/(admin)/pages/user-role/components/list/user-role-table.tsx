import { EmptyState } from "@/components/ui/empty-state";
import { ShieldCheck } from "lucide-react";
import type { UserRoleItem } from "../../_types/user-role";
import { UserRoleTableRow } from "./user-role-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = ["Role / Penugasan", "Scope", "Wilayah", "Masa Berlaku", "Status"];

type UserRoleTableProps = {
  items: UserRoleItem[];
  loading: boolean;
  userSelected: boolean;
  hasActiveFilter: boolean;
  selectedIds: Set<string>;
  canManage?: boolean;
  onSelectAll: (checked: boolean) => void;
  onToggleOne: (id: string) => void;
  onEditOne?: (item: UserRoleItem) => void;
  onRevokeOne?: (item: UserRoleItem) => void;
  onResetFilters: () => void;
};

export function UserRoleTable({
  items,
  loading,
  userSelected,
  hasActiveFilter,
  selectedIds,
  canManage = false,
  onSelectAll,
  onToggleOne,
  onEditOne,
  onRevokeOne,
  onResetFilters,
}: UserRoleTableProps) {
  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Memuat data penugasan role...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<ShieldCheck className="h-8 w-8" />}
        title="Data penugasan role tidak ditemukan"
        description={
          !userSelected
            ? "Pilih user pada filter di atas untuk melihat penugasan rolenya."
            : hasActiveFilter
              ? "Coba ubah kata kunci pencarian atau filter."
              : "Belum ada penugasan role untuk user ini."
        }
        action={hasActiveFilter ? { label: "Reset filter", onClick: onResetFilters } : undefined}
      />
    );
  }

  const allSelected = items.every((item) => selectedIds.has(item.id));
  const showActions = Boolean(canManage && (onEditOne || onRevokeOne));

  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            {canManage && (
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-primary"
                  checked={allSelected}
                  onChange={(e) => onSelectAll(e.target.checked)}
                  aria-label="Select all"
                />
              </th>
            )}
            {COLUMNS.map((column) => (
              <th key={column} className={TH}>
                {column}
              </th>
            ))}
            {showActions && (
              <th className="py-3 pr-4 text-center font-medium text-muted-foreground">Aksi</th>
            )}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <UserRoleTableRow
              key={item.id}
              item={item}
              selected={selectedIds.has(item.id)}
              canManage={canManage}
              onToggle={onToggleOne}
              onEdit={onEditOne}
              onRevoke={onRevokeOne}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}