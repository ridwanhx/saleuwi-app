import { Badge } from "@/components/ui/badge";
import { Eye } from "lucide-react";
import Link from "next/link";
import { BILL_STATUS_LABEL } from "../../_constants/bills";
import type { Bill, BillStatus } from "../../_types/bills";
import {
  formatDate,
  formatRupiah,
  getBillBadgeVariant,
  isOverdue,
} from "../../_utils/bills-formatters";

export function BillTableRow({ bill }: { bill: Bill }) {
  const statusLabel = BILL_STATUS_LABEL[bill.status as BillStatus] ?? bill.status;
  const overdue = isOverdue(bill);

  return (
    <div className="grid grid-cols-2 items-center gap-x-4 gap-y-3 rounded-lg border border-border bg-background px-4 py-3 sm:grid-cols-[minmax(150px,1.6fr)_minmax(110px,1fr)_minmax(105px,1fr)_minmax(115px,1fr)_minmax(120px,1.1fr)_auto]">
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">Jenis Iuran</p>
        <p className="truncate font-medium">{bill.jenisIuran.nama}</p>
        <p className="font-mono text-[11px] text-muted-foreground">
          Kode: {bill.jenisIuran.kode}
        </p>
      </div>

      <div>
        <p className="text-[11px] text-muted-foreground">Periode</p>
        <p className="text-sm">{formatDate(bill.periode, "monthYear")}</p>
      </div>

      <div>
        <p className="text-[11px] text-muted-foreground">Nominal</p>
        <p className="font-medium tabular-nums">{formatRupiah(bill.nominal)}</p>
      </div>

      <div>
        <p className="text-[11px] text-muted-foreground">Jatuh Tempo</p>
        <p className="text-sm">{formatDate(bill.jatuhTempo)}</p>
        {overdue && (
          <p className="text-[11px] font-medium text-destructive">Terlambat</p>
        )}
      </div>

      <div className="min-w-0">
        <p className="mb-1 text-[11px] text-muted-foreground">Status</p>
        <Badge variant={getBillBadgeVariant(bill.status)}>{statusLabel}</Badge>
        {bill.status === "LUNAS" && bill.lunasPada && (
          <p className="mt-1 text-[11px] text-muted-foreground">
            {formatDate(bill.lunasPada, "dateTime")}
          </p>
        )}
        {bill.status === "DIHENTIKAN" && bill.alasanHenti && (
          <p
            className="mt-1 truncate text-[11px] text-muted-foreground"
            title={bill.alasanHenti}
          >
            {bill.alasanHenti}
          </p>
        )}
      </div>

      <div className="col-span-2 flex justify-end border-t border-border pt-2 sm:col-span-1 sm:border-t-0 sm:pt-0">
        <Link
          href={`/pages/modules/finance/bills/detail/${bill.id}`}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <Eye className="h-3.5 w-3.5" />
          Detail
        </Link>
      </div>
    </div>
  );
}