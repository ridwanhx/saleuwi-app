import { EmptyState } from "@/components/ui/empty-state";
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
  rowId: (row: T) => string;
  rowLabel: (row: T) => string;
  cells: (row: T) => ReactNode[];
  onEdit: (row: T) => void;
  onDelete: (row: T) => void;
};

/** Tabel generik untuk RW & RT: kolom data + kolom aksi edit/hapus. */
export function RegionTable<T>({
  rows,
  columns,
  loading,
  hasActiveFilter,
  emptyText,
  rowId,
  rowLabel,
  cells,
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
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            {columns.map((c) => (
              <th key={c} className={TH}>
                {c}
              </th>
            ))}
            <th className="py-3 pr-4 text-center font-medium text-muted-foreground">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowId(row)} className="border-b border-border last:border-0 hover:bg-muted/50">
              {cells(row).map((cell, i) => (
                <td key={i} className="px-4 py-3">
                  {cell}
                </td>
              ))}
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(row)}
                    aria-label={`Edit ${rowLabel(row)}`}
                    className={`${ACTION} hover:bg-muted hover:text-foreground`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(row)}
                    aria-label={`Hapus ${rowLabel(row)}`}
                    className={`${ACTION} hover:bg-destructive/10 hover:text-destructive`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
