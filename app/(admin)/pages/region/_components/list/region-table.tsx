import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { MapPin, Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const ACTION =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors";

type Props<T> = {
  rows: T[];
  columns: string[];
  loading: boolean;
  hasActiveFilter: boolean;
  emptyText: string;
  selectedIds: Set<string>;
  onSelectAll: (checked: boolean) => void;
  onToggleOne: (id: string) => void;
  onResetFilters: () => void;
  rowId: (row: T) => string;
  rowLabel: (row: T) => string;
  cells: (row: T) => ReactNode[];
  canManage?: boolean;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
};

/** Tabel generik untuk RW & RT: kolom data + kolom aksi edit/hapus. */
export function RegionTable<T>({
  rows,
  columns,
  loading,
  hasActiveFilter,
  emptyText,
  selectedIds,
  onSelectAll,
  onToggleOne,
  onResetFilters,
  rowId,
  rowLabel,
  cells,
  canManage = false,
  onEdit,
  onDelete,
}: Props<T>) {
  if (loading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Memuat data wilayah...</div>;
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<MapPin className="h-8 w-8" />}
        title="Data tidak ditemukan"
        description={hasActiveFilter ? "Coba ubah kata kunci pencarian atau filter." : emptyText}
        action={hasActiveFilter ? { label: "Reset filter", onClick: onResetFilters } : undefined}
      />
    );
  }

  const allSelected = rows.every((r) => selectedIds.has(rowId(r)));
  const showActions = Boolean(canManage && (onEdit || onDelete));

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
            {columns.map((c) => (
              <th key={c} className={TH}>
                {c}
              </th>
            ))}
            {showActions && (
              <th className="py-3 pr-4 text-center font-medium text-muted-foreground">Aksi</th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowId(row)}
              className={cn(
                "border-b border-border last:border-0",
                selectedIds.has(rowId(row)) ? "bg-muted/60" : "hover:bg-muted/50",
              )}
            >
              {canManage && (
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-primary"
                    checked={selectedIds.has(rowId(row))}
                    onChange={() => onToggleOne(rowId(row))}
                    aria-label={`Select ${rowLabel(row)}`}
                  />
                </td>
              )}
              {cells(row).map((cell, i) => (
                <td key={i} className="px-4 py-3">
                  {cell}
                </td>
              ))}
              {showActions && (
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    {onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(row)}
                        aria-label={`Edit ${rowLabel(row)}`}
                        className={`${ACTION} hover:bg-muted hover:text-foreground`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(row)}
                        aria-label={`Hapus ${rowLabel(row)}`}
                        className={`${ACTION} hover:bg-destructive/10 hover:text-destructive`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}