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
import { KkCell } from "./kk-cell";

export function BillTableRow({ bill }: { bill: Bill }) {
  const statusLabel = BILL_STATUS_LABEL[bill.status as BillStatus] ?? bill.status;

  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/50">
      <td className="px-4 py-3">
        <KkCell kk={bill.kartuKeluarga} />
      </td>

      <td className="px-4 py-3">
        <p className="font-medium">{bill.jenisIuran.nama}</p>
        <p className="font-mono text-xs text-muted-foreground">{bill.jenisIuran.kode}</p>
      </td>

      <td className="px-4 py-3 text-xs">{formatDate(bill.periode, "monthYear")}</td>

      <td className="px-4 py-3 font-medium">{formatRupiah(bill.nominal)}</td>

      <td className="px-4 py-3 text-xs">
        <p>{formatDate(bill.jatuhTempo)}</p>
        {isOverdue(bill) && <p className="font-medium text-destructive">Terlambat</p>}
      </td>

      <td className="px-4 py-3">
        <Badge variant={getBillBadgeVariant(bill.status)}>{statusLabel}</Badge>
        {bill.status === "LUNAS" && (
          <p className="mt-1 text-xs text-muted-foreground">{formatDate(bill.lunasPada, "dateTime")}</p>
        )}
        {bill.status === "DIHENTIKAN" && bill.alasanHenti && (
          <p className="mt-1 max-w-48 truncate text-xs text-muted-foreground" title={bill.alasanHenti}>
            {bill.alasanHenti}
          </p>
        )}
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-center">
          <Link
            href={`/pages/modules/finance/bills/detail/${bill.id}`}
            title="Lihat detail tagihan"
            aria-label={`Lihat detail tagihan ${bill.jenisIuran.nama}`}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Eye className="h-4 w-4" />
          </Link>
        </div>
      </td>
    </tr>
  );
}