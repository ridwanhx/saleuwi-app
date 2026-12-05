import { EmptyState } from "@/components/ui/empty-state";
import { Users } from "lucide-react";
import type { KartuKeluarga, KkStatus } from "../../_types/civil-registry";
import { KkTableRow } from "./kk-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = [
  "Kepala Keluarga / No. KK",
  "Alamat",
  "Wilayah",
  "Anggota",
  "Terdaftar",
  "Status",
];

type KkTableProps = {
  items: KartuKeluarga[];
  loading: boolean;
  hasActiveFilter: boolean;
  selectedIds: Set<string>;
  updatingStatusId: string | null;
  canManage?: boolean;
  onSelectAll: (checked: boolean) => void;
  onToggleOne: (id: string) => void;
  onStatusChange?: (id: string, next: KkStatus) => void;
  onEditOne?: (kk: KartuKeluarga) => void;
  onDeactivateOne?: (kk: KartuKeluarga) => void;
  onResetFilters: () => void;
};

export function KkTable({
  items,
  loading,
  hasActiveFilter,
  selectedIds,
  updatingStatusId,
  canManage = false,
  onSelectAll,
  onToggleOne,
  onStatusChange,
  onEditOne,
  onDeactivateOne,
  onResetFilters,
}: KkTableProps) {
  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Memuat data kartu keluarga...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<Users className="h-8 w-8" />}
        title="Data kartu keluarga tidak ditemukan"
        description={
          hasActiveFilter
            ? "Coba ubah kata kunci pencarian atau filter status."
            : "Belum ada kartu keluarga yang terdaftar."
        }
        action={
          hasActiveFilter
            ? { label: "Reset filter", onClick: onResetFilters }
            : undefined
        }
      />
    );
  }

  const allSelected = items.every((kk) => selectedIds.has(kk.id));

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
            <th className="py-3 pr-4 text-center font-medium text-muted-foreground">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((kk) => (
            <KkTableRow
              key={kk.id}
              kk={kk}
              selected={selectedIds.has(kk.id)}
              updatingStatus={updatingStatusId === kk.id}
              canManage={canManage}
              onToggle={onToggleOne}
              onStatusChange={onStatusChange}
              onEdit={onEditOne}
              onDeactivate={onDeactivateOne}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}