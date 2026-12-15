import { EmptyState } from "@/components/ui/empty-state";
import { Receipt } from "lucide-react";
import type { DuesType } from "../../_types/dues-type";
import { DuesTypeTableRow } from "./dues-type-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = ["Jenis Iuran", "Wilayah", "Tarif Berlaku", "Langganan Aktif", "Status"];

type DuesTypeTableProps = {
  duesTypes: DuesType[];
  loading: boolean;
  hasActiveFilter: boolean;
  canManage: boolean;
  onEditOne: (duesType: DuesType) => void;
  onDeleteOne: (duesType: DuesType) => void;
  onResetFilters: () => void;
};

export function DuesTypeTable({
  duesTypes,
  loading,
  hasActiveFilter,
  canManage,
  onEditOne,
  onDeleteOne,
  onResetFilters,
}: DuesTypeTableProps) {
  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Memuat data jenis iuran...
      </div>
    );
  }

  if (duesTypes.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<Receipt className="h-8 w-8" />}
        title="Jenis iuran tidak ditemukan"
        description={
          hasActiveFilter
            ? "Coba ubah kata kunci pencarian atau filter status."
            : "Belum ada jenis iuran yang terdaftar."
        }
        action={hasActiveFilter ? { label: "Reset filter", onClick: onResetFilters } : undefined}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            {COLUMNS.map((column) => (
              <th key={column} className={TH}>
                {column}
              </th>
            ))}
            <th className="py-3 pr-4 text-center font-medium text-muted-foreground">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {duesTypes.map((duesType) => (
            <DuesTypeTableRow
              key={duesType.id}
              duesType={duesType}
              canManage={canManage}
              onEdit={onEditOne}
              onDelete={onDeleteOne}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
