import { EmptyState } from "@/components/ui/empty-state";
import { Receipt } from "lucide-react";
import type { Bill } from "../../_types/bills";
import { BillTableRow } from "./bill-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = ["KK / Kepala Keluarga", "Jenis Iuran", "Periode", "Nominal", "Jatuh Tempo", "Status"];

type BillTableProps = {
  bills: Bill[];
  loading: boolean;
  hasActiveFilter: boolean;
  onResetFilters: () => void;
};

export function BillTable({ bills, loading, hasActiveFilter, onResetFilters }: BillTableProps) {
  if (loading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Memuat data tagihan...</div>;
  }

  if (bills.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<Receipt className="h-8 w-8" />}
        title="Data tagihan tidak ditemukan"
        description={
          hasActiveFilter
            ? "Coba ubah periode, jenis iuran, atau filter status."
            : "Belum ada tagihan. Generate tagihan bulanan untuk membuatnya."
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
          {bills.map((bill) => (
            <BillTableRow key={bill.id} bill={bill} />
          ))}
        </tbody>
      </table>
    </div>
  );
}