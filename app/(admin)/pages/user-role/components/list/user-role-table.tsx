"use client";

import { UserRoleItem } from "../../_types/user-role";
import { UserRoleTableRow } from "./user-role-table-row";

interface UserRoleTableProps {
  items: UserRoleItem[];
  loading: boolean;
  submitting?: boolean;
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: (ids: string[]) => void;
  onEdit?: (item: UserRoleItem) => void;
  onRevoke: (id: string) => void;
}

export function UserRoleTable({
  items,
  loading,
  submitting = false,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onEdit,
  onRevoke,
}: UserRoleTableProps) {
  const rowIds = items.map((item) => item.id);
  const allSelected =
    rowIds.length > 0 && rowIds.every((id) => selectedIds.includes(id));

  return (
    <div className="overflow-x-auto rounded-lg border bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-neutral-50 text-xs uppercase text-neutral-600">
          <tr>
            <th className="w-10 px-3 py-2.5">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={() => onToggleSelectAll(rowIds)}
                aria-label="Pilih semua baris"
              />
            </th>
            <th className="px-4 py-2.5">Role</th>
            <th className="px-4 py-2.5">Scope</th>
            <th className="px-4 py-2.5">Wilayah</th>
            <th className="px-4 py-2.5">Masa Berlaku</th>
            <th className="px-4 py-2.5">Status</th>
            <th className="px-4 py-2.5 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={7} className="px-4 py-6 text-center text-neutral-500">
                Memuat data penugasan role...
              </td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-6 text-center text-neutral-500">
                Tidak ada data penugasan role.
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <UserRoleTableRow
                key={item.id}
                item={item}
                selected={selectedIds.includes(item.id)}
                submitting={submitting}
                onToggleSelect={onToggleSelect}
                onEdit={onEdit}
                onRevoke={onRevoke}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}