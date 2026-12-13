import { EmptyState } from "@/components/ui/empty-state";
import { User as UserIcon } from "lucide-react";
import type { User, UserStatus } from "../../_types/user";
import { UserTableRow } from "./user-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = ["Akun / Identitas", "NIK", "Kontak", "Login Terakhir", "Status"];

type UserTableProps = {
  users: User[];
  loading: boolean;
  hasActiveFilter: boolean;
  selectedIds: Set<string>;
  updatingStatusId: string | null;
  canManage?: boolean;
  onSelectAll: (checked: boolean) => void;
  onToggleOne: (id: string) => void;
  onStatusChange: (id: string, next: UserStatus) => void;
  onEditOne: (user: User) => void;
  onDeleteOne: (user: User) => void;
  onResetFilters: () => void;
};

export function UserTable({
  users,
  loading,
  hasActiveFilter,
  selectedIds,
  updatingStatusId,
  onSelectAll,
  onToggleOne,
  onStatusChange,
  onEditOne,
  onDeleteOne,
  onResetFilters,
}: UserTableProps) {
  if (loading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Memuat data user...</div>;
  }

  if (users.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<UserIcon className="h-8 w-8" />}
        title="Data user tidak ditemukan"
        description={
          hasActiveFilter
            ? "Coba ubah kata kunci pencarian atau filter status."
            : "Belum ada akun user yang terdaftar."
        }
        action={hasActiveFilter ? { label: "Reset filter", onClick: onResetFilters } : undefined}
      />
    );
  }

  const allSelected = users.every((u) => selectedIds.has(u.id));

  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="w-10 px-4 py-3">
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary"
                checked={allSelected}
                onChange={(e) => onSelectAll(e.target.checked)}
                aria-label="Select all"
              />
            </th>
            {COLUMNS.map((column) => (
              <th key={column} className={TH}>
                {column}
              </th>
            ))}
            <th className="py-3 pr-4 text-center font-medium text-muted-foreground">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <UserTableRow
              key={user.id}
              user={user}
              selected={selectedIds.has(user.id)}
              updatingStatus={updatingStatusId === user.id}
              onToggle={onToggleOne}
              onStatusChange={onStatusChange}
              onEdit={onEditOne}
              onDelete={onDeleteOne}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
