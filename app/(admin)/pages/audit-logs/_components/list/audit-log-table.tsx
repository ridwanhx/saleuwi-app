import { EmptyState } from "@/components/ui/empty-state";
import { AlertTriangle, ScrollText } from "lucide-react";
import type { AuditLog } from "../../_types/audit-log";
import { AuditLogTableRow } from "./audit-log-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = ["Waktu", "Aktor", "Aksi", "Entitas", "Ringkasan", "Wilayah"];

type AuditLogTableProps = {
  logs: AuditLog[];
  loading: boolean;
  error: string | null;
  hasActiveFilter: boolean;
  onViewDetail: (log: AuditLog) => void;
  onRetry: () => void;
  onResetFilters: () => void;
};

export function AuditLogTable({
  logs,
  loading,
  error,
  hasActiveFilter,
  onViewDetail,
  onRetry,
  onResetFilters,
}: AuditLogTableProps) {
  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Memuat log aktivitas...
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        className="m-4"
        icon={<AlertTriangle className="h-8 w-8" />}
        title="Gagal memuat log aktivitas"
        description={error}
        action={{ label: "Coba lagi", onClick: onRetry }}
      />
    );
  }

  if (logs.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<ScrollText className="h-8 w-8" />}
        title="Log aktivitas tidak ditemukan"
        description={
          hasActiveFilter
            ? "Coba ubah kata kunci pencarian atau rentang tanggal."
            : "Belum ada aktivitas yang tercatat."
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
            <th className="py-3 pr-4 text-center font-medium text-muted-foreground">Detail</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <AuditLogTableRow key={log.id} log={log} onViewDetail={onViewDetail} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
