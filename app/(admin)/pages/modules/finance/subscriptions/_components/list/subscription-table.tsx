import { EmptyState } from "@/components/ui/empty-state";
import { Repeat } from "lucide-react";
import type { Subscription } from "../../_types/subscriptions";
import { SubscriptionTableRow } from "./subscription-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = ["KK / Kepala Keluarga", "Jenis Iuran", "Tarif", "Mulai", "Status"];

type SubscriptionTableProps = {
  subscriptions: Subscription[];
  loading: boolean;
  hasActiveFilter: boolean;
  canManage: boolean;
  onStop: (subscription: Subscription) => void;
  onResetFilters: () => void;
};

export function SubscriptionTable({
  subscriptions,
  loading,
  hasActiveFilter,
  canManage,
  onStop,
  onResetFilters,
}: SubscriptionTableProps) {
  if (loading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Memuat data langganan...</div>;
  }

  if (subscriptions.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<Repeat className="h-8 w-8" />}
        title="Data langganan tidak ditemukan"
        description={
          hasActiveFilter
            ? "Coba ubah jenis iuran atau filter status."
            : "Belum ada KK yang berlangganan iuran."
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
            {canManage && (
              <th className="py-3 pr-4 text-center font-medium text-muted-foreground">Aksi</th>
            )}
          </tr>
        </thead>
        <tbody>
          {subscriptions.map((subscription) => (
            <SubscriptionTableRow
              key={subscription.id}
              subscription={subscription}
              canManage={canManage}
              onStop={onStop}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
