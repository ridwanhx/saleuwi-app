"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, Wallet } from "lucide-react";
import { Fragment, useState } from "react";
import type { MonthPaymentGroup, PaymentTableProps, YearPaymentGroup } from "../../_types/payment";
import { formatRupiah } from "../../_utils/payment-formatters";
import { getLocalMonthKey, groupPaymentsByYearAndMonth } from "../../_utils/payment-grouping";
import { PaymentTableRow } from "./payment-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = ["Keluarga", "Tagihan", "Metode", "Total", "Tanggal", "Status"];
const COL_SPAN = COLUMNS.length + 1;

function GroupSummaryPills({
  pendingCount,
  successCount,
  successTotal,
}: {
  pendingCount: number;
  successCount: number;
  successTotal: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 pl-6 text-xs tabular-nums sm:pl-0">
      {pendingCount > 0 && (
        <span className="rounded-full bg-warning/15 px-2.5 py-0.5 font-medium text-warning">
          {pendingCount} menunggu
        </span>
      )}
      {successCount > 0 && (
        <span className="rounded-full bg-success/10 px-2.5 py-0.5 font-medium text-success">
          {successCount} berhasil
        </span>
      )}
      <span className="font-semibold text-foreground">{formatRupiah(successTotal)}</span>
    </div>
  );
}

export function PaymentTable({
  payments,
  loading,
  hasActiveFilter,
  canVerify,
  onVerify,
  onPay,
  onResetFilters,
}: PaymentTableProps) {
  const [currentMonthKey] = useState(() => getLocalMonthKey(new Date()));
  const [openYears, setOpenYears] = useState<Record<string, boolean>>({});
  const [openMonths, setOpenMonths] = useState<Record<string, boolean>>({});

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

  const renderHeader = () => (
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
  );

  // Scope SELF (warga): tetap list datar biasa
  if (!canVerify) {
    return (
      <div className="overflow-x-auto">
        <table className="data-table w-full text-sm">
          {renderHeader()}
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

  const years = groupPaymentsByYearAndMonth(payments, currentMonthKey);

  const isYearExpanded = (group: YearPaymentGroup) => {
    if (hasActiveFilter) return true;
    if (openYears[group.year] !== undefined) return openYears[group.year];
    return group.isCurrent || group.pendingCount > 0;
  };

  const isMonthExpanded = (group: MonthPaymentGroup) => {
    if (hasActiveFilter) return true;
    if (openMonths[group.key] !== undefined) return openMonths[group.key];
    return group.isCurrent || group.pendingCount > 0;
  };

  const toggleYear = (group: YearPaymentGroup) =>
    setOpenYears((prev) => ({ ...prev, [group.year]: !isYearExpanded(group) }));

  const toggleMonth = (group: MonthPaymentGroup) =>
    setOpenMonths((prev) => ({ ...prev, [group.key]: !isMonthExpanded(group) }));

  const renderMonthRows = (month: MonthPaymentGroup, nested: boolean) => {
    const expanded = isMonthExpanded(month);

    return (
      <Fragment key={month.key}>
        <tr
          onClick={() => toggleMonth(month)}
          className="cursor-pointer border-b border-border bg-muted/40 transition-colors hover:bg-muted/70"
        >
          <td colSpan={COL_SPAN} className={cn("py-2.5 pr-4", nested ? "pl-8" : "pl-4")}>
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {expanded ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                )}
                <span className="text-sm font-semibold">{month.label}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-medium",
                    month.isCurrent
                      ? "bg-primary/10 text-primary"
                      : "bg-background text-muted-foreground",
                  )}
                >
                  {month.isCurrent ? "Periode berjalan" : "Arsip"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {month.items.length} transaksi
                </span>
              </div>

              <GroupSummaryPills
                pendingCount={month.pendingCount}
                successCount={month.successCount}
                successTotal={month.successTotal}
              />
            </div>
          </td>
        </tr>

        {expanded &&
          month.items.map((payment) => (
            <PaymentTableRow
              key={payment.id}
              payment={payment}
              canVerify={canVerify}
              onVerify={onVerify}
              onPay={onPay}
            />
          ))}
      </Fragment>
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full text-sm">
        {renderHeader()}
        <tbody>
          {years.map((yearGroup) => {
            if (yearGroup.isCurrent) {
              return (
                <Fragment key={yearGroup.year}>
                  {yearGroup.months.map((month) => renderMonthRows(month, false))}
                </Fragment>
              );
            }

            const expanded = isYearExpanded(yearGroup);

            return (
              <Fragment key={yearGroup.year}>
                <tr
                  onClick={() => toggleYear(yearGroup)}
                  className="cursor-pointer border-b border-border bg-muted/70 transition-colors hover:bg-muted"
                >
                  <td colSpan={COL_SPAN} className="px-4 py-3">
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-2">
                        {expanded ? (
                          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                        <span className="text-sm font-bold">Arsip {yearGroup.year}</span>
                        <span className="rounded-full bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                          {yearGroup.months.length} bulan · {yearGroup.totalCount} transaksi
                        </span>
                      </div>

                      <GroupSummaryPills
                        pendingCount={yearGroup.pendingCount}
                        successCount={yearGroup.successCount}
                        successTotal={yearGroup.successTotal}
                      />
                    </div>
                  </td>
                </tr>

                {expanded && yearGroup.months.map((month) => renderMonthRows(month, true))}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}