import { cn } from "@/lib/utils";
import type { PayableBill } from "../../_types/payment";
import {
  formatDate,
  formatPeriode,
  formatRupiah,
  getKkTitle,
} from "../../_utils/payment-formatters";

type PayableBillListProps = {
  bills: PayableBill[];
  loading: boolean;
  selected: Set<string>;
  /** KK dari tagihan terpilih; tagihan KK lain dinonaktifkan karena satu pembayaran = satu KK. */
  kkId: string | null;
  disabled?: boolean;
  onToggle: (id: string) => void;
};

export function PayableBillList({
  bills,
  loading,
  selected,
  kkId,
  disabled,
  onToggle,
}: PayableBillListProps) {
  if (loading) {
    return <p className="p-3 text-sm text-muted-foreground">Memuat tagihan...</p>;
  }

  if (bills.length === 0) {
    return (
      <p className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
        Tidak ada tagihan yang perlu dibayar.
      </p>
    );
  }

  return (
    <div className="max-h-64 space-y-1.5 overflow-y-auto rounded-md border bg-muted/40 p-2">
      {bills.map((bill) => {
        const otherKk = kkId !== null && bill.kkId !== kkId;
        const id = `bill-${bill.id}`;

        return (
          <label
            key={bill.id}
            htmlFor={id}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-muted",
              (otherKk || disabled) && "cursor-not-allowed opacity-50 hover:bg-transparent",
            )}
          >
            <input
              id={id}
              type="checkbox"
              className="h-4 w-4 accent-primary"
              checked={selected.has(bill.id)}
              disabled={otherKk || disabled}
              onChange={() => onToggle(bill.id)}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {bill.jenisIuran.nama} · {formatPeriode(bill.periode)}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {getKkTitle(bill.kartuKeluarga)} · Jatuh tempo {formatDate(bill.jatuhTempo, "date")}
              </p>
            </div>
            <span className="shrink-0 font-medium">{formatRupiah(bill.nominal)}</span>
          </label>
        );
      })}
    </div>
  );
}
