import { EmptyState } from "@/components/ui/empty-state";
import { Users } from "lucide-react";
import type { Resident } from "../../_types/resident";
import { ResidentTableRow } from "./resident-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = ["Warga", "NIK", "Tanggal Lahir", "Hubungan", "Status"];

type ResidentTableProps = {
  residents: Resident[];
  loading: boolean;
  hasActiveFilter: boolean;
  onEditOne: (resident: Resident) => void;
  onChangeStatusOne: (resident: Resident) => void;
  onResetFilters: () => void;
};

export function ResidentTable({
  residents,
  loading,
  hasActiveFilter,
  onEditOne,
  onChangeStatusOne,
  onResetFilters,
}: ResidentTableProps) {
  if (loading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Memuat data warga...</div>;
  }

  if (residents.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<Users className="h-8 w-8" />}
        title="Data warga tidak ditemukan"
        description={
          hasActiveFilter
            ? "Coba ubah kata kunci pencarian atau filter status."
            : "Belum ada warga yang terdaftar."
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
          {residents.map((resident) => (
            <ResidentTableRow
              key={resident.id}
              resident={resident}
              onEdit={onEditOne}
              onChangeStatus={onChangeStatusOne}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
