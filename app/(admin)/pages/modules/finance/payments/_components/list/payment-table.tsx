import { EmptyState } from "@/components/ui/empty-state";
import { Wallet } from "lucide-react";
import type { Payment } from "../../_types/payment";
import { PaymentTableRow } from "./payment-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = ["Keluarga", "Tagihan", "Metode", "Total", "Tanggal", "Status"];

type PaymentTableProps = {
  payments: Payment[];
  loading: boolean;
  hasActiveFilter: boolean;
  canVerify: boolean;
  onVerify: (payment: Payment) => void;
  onPay: (payment: Payment) => void;
  onResetFilters: () => void;
};

export function PaymentTable({
  payments,
  loading,
  hasActiveFilter,
  canVerify,
  onVerify,
  onPay,
  onResetFilters,
}: PaymentTableProps) {
  if (loading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Memuat data pembayaran...</div>;
  }

  if (payments.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<Wallet className="h-8 w-8" />}
        title="Data pembayaran tidak ditemukan"
        description={
          hasActiveFilter ? "Coba ubah filter status." : "Belum ada pembayaran iuran yang tercatat."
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
          {payments.map((payment) => (
            <PaymentTableRow
              key={payment.id}
              payment={payment}
              canVerify={canVerify}
              onVerify={onVerify}
              onPay={onPay}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}