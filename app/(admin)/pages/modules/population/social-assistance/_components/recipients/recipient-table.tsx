import { EmptyState } from "@/components/ui/empty-state";
import { HandHeart } from "lucide-react";
import type { Recipient, RecipientStatus } from "../../_types/social-assistance";
import { RecipientTableRow } from "./recipient-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = ["Kartu Keluarga", "Program", "Periode", "No. Referensi", "Status"];

type RecipientTableProps = {
  recipients: Recipient[];
  loading: boolean;
  hasActiveFilter: boolean;
  updatingStatusId: string | null;
  canManage: boolean;
  onStatusChange: (id: string, next: RecipientStatus) => void;
  onViewOne: (recipient: Recipient) => void;
  onEditOne: (recipient: Recipient) => void;
  onResetFilters: () => void;
};

export function RecipientTable({
  recipients,
  loading,
  hasActiveFilter,
  updatingStatusId,
  canManage,
  onStatusChange,
  onViewOne,
  onEditOne,
  onResetFilters,
}: RecipientTableProps) {
  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Memuat data penerima bansos...
      </div>
    );
  }

  if (recipients.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<HandHeart className="h-8 w-8" />}
        title="Data penerima tidak ditemukan"
        description={
          hasActiveFilter
            ? "Coba ubah kata kunci pencarian atau filter yang dipakai."
            : "Belum ada Kartu Keluarga yang terdaftar sebagai penerima bansos."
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
          {recipients.map((recipient) => (
            <RecipientTableRow
              key={recipient.id}
              recipient={recipient}
              canManage={canManage}
              updatingStatus={updatingStatusId === recipient.id}
              onStatusChange={onStatusChange}
              onView={onViewOne}
              onEdit={onEditOne}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}