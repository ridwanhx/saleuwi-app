"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, Receipt } from "lucide-react";
import { Fragment, useState } from "react";
import type { Bill, KartuKeluargaSummary } from "../../_types/bills";
import { formatDate, formatRupiah, isOverdue } from "../../_utils/bills-formatters";
import { BillTableRow } from "./bill-table-row";
import { KkCell } from "./kk-cell";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";

type PeriodBillGroup = {
  key: string; // YYYY-MM
  label: string; // contoh: "Desember 2026"
  hasOpenBills: boolean;
  unpaidTotal: number;
  periodTotal: number;
  items: Bill[];
};

type KkBillGroup = {
  kkId: string;
  kk: KartuKeluargaSummary;
  unpaidCount: number;
  pendingCount: number;
  paidCount: number;
  overdueCount: number;
  unpaidTotal: number;
  totalItems: number;
  periods: PeriodBillGroup[];
};

function getPeriodKey(periode: string): string {
  return periode.slice(0, 7);
}

function groupByKkAndPeriod(bills: Bill[]): KkBillGroup[] {
  const kkMap = new Map<
    string,
    {
      group: Omit<KkBillGroup, "periods">;
      periodMap: Map<string, PeriodBillGroup>;
    }
  >();

  for (const bill of bills) {
    let bucket = kkMap.get(bill.kkId);
    if (!bucket) {
      bucket = {
        group: {
          kkId: bill.kkId,
          kk: bill.kartuKeluarga,
          unpaidCount: 0,
          pendingCount: 0,
          paidCount: 0,
          overdueCount: 0,
          unpaidTotal: 0,
          totalItems: 0,
        },
        periodMap: new Map(),
      };
      kkMap.set(bill.kkId, bucket);
    }

    const { group, periodMap } = bucket;
    group.totalItems += 1;

    if (bill.status === "BELUM_BAYAR") {
      group.unpaidCount += 1;
      group.unpaidTotal += bill.nominal;
    } else if (bill.status === "MENUNGGU_VERIFIKASI") {
      group.pendingCount += 1;
    } else if (bill.status === "LUNAS") {
      group.paidCount += 1;
    }

    if (isOverdue(bill)) group.overdueCount += 1;

    const periodKey = getPeriodKey(bill.periode);
    let periodGroup = periodMap.get(periodKey);
    if (!periodGroup) {
      periodGroup = {
        key: periodKey,
        label: formatDate(bill.periode, "monthYear"),
        hasOpenBills: false,
        unpaidTotal: 0,
        periodTotal: 0,
        items: [],
      };
      periodMap.set(periodKey, periodGroup);
    }

    periodGroup.items.push(bill);
    periodGroup.periodTotal += bill.nominal;
    if (bill.status === "BELUM_BAYAR") {
      periodGroup.unpaidTotal += bill.nominal;
      periodGroup.hasOpenBills = true;
    } else if (bill.status === "MENUNGGU_VERIFIKASI") {
      periodGroup.hasOpenBills = true;
    }
  }

  return Array.from(kkMap.values()).map(({ group, periodMap }) => ({
    ...group,
    periods: Array.from(periodMap.values()).sort((a, b) => b.key.localeCompare(a.key)),
  }));
}

type BillTableProps = {
  bills: Bill[];
  loading: boolean;
  hasActiveFilter: boolean;
  onResetFilters: () => void;
};

export function BillTable({ bills, loading, hasActiveFilter, onResetFilters }: BillTableProps) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [openPeriods, setOpenPeriods] = useState<Record<string, boolean>>({});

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

  const groups = groupByKkAndPeriod(bills);

  const isExpanded = (kkId: string) => {
    if (openGroups[kkId] !== undefined) return openGroups[kkId];
    return hasActiveFilter;
  };

  const toggleGroup = (kkId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [kkId]: !isExpanded(kkId),
    }));
  };

  const isPeriodExpanded = (kkId: string, period: PeriodBillGroup) => {
    if (hasActiveFilter) return true;
    const key = `${kkId}:${period.key}`;
    if (openPeriods[key] !== undefined) return openPeriods[key];
    return period.hasOpenBills;
  };

  const togglePeriod = (kkId: string, period: PeriodBillGroup) => {
    const key = `${kkId}:${period.key}`;
    setOpenPeriods((prev) => ({
      ...prev,
      [key]: !isPeriodExpanded(kkId, period),
    }));
  };

  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className={cn(TH, "w-10")} aria-label="Expand" />
            <th className={TH}>KK / Kepala Keluarga</th>
            <th className={TH}>Status Tagihan</th>
            <th className={cn(TH, "text-right")}>Sisa Tagihan</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => {
            const expanded = isExpanded(group.kkId);

            return (
              <Fragment key={group.kkId}>
                <tr
                  onClick={() => toggleGroup(group.kkId)}
                  className="cursor-pointer border-b border-border transition-colors hover:bg-muted/50"
                >
                  <td className="px-4 py-3 text-muted-foreground">
                    {expanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <KkCell kk={group.kk} />
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      {group.unpaidCount > 0 && (
                        <span className="rounded-full bg-warning/15 px-2.5 py-0.5 font-medium text-warning">
                          {group.unpaidCount} belum bayar
                        </span>
                      )}
                      {group.pendingCount > 0 && (
                        <span className="rounded-full bg-info/15 px-2.5 py-0.5 font-medium text-info">
                          {group.pendingCount} menunggu
                        </span>
                      )}
                      {group.paidCount > 0 && (
                        <span className="rounded-full bg-success/10 px-2.5 py-0.5 font-medium text-success">
                          {group.paidCount} lunas
                        </span>
                      )}
                      {group.overdueCount > 0 && (
                        <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 font-medium text-destructive">
                          {group.overdueCount} terlambat
                        </span>
                      )}
                    </div>
                  </td>

                  <td
                    className={cn(
                      "whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums",
                      group.unpaidTotal === 0 && "text-success",
                    )}
                  >
                    {formatRupiah(group.unpaidTotal)}
                  </td>
                </tr>

                {expanded && (
                  <tr className="border-b border-border bg-muted/25">
                    <td colSpan={4} className="px-4 py-3 sm:pl-12">
                      <div className="space-y-3">
                        {group.periods.map((period) => {
                          const periodExpanded = isPeriodExpanded(group.kkId, period);

                          return (
                            <div
                              key={period.key}
                              className="overflow-hidden rounded-lg border border-border bg-background/70"
                            >
                              <button
                                type="button"
                                onClick={() => togglePeriod(group.kkId, period)}
                                className="flex w-full cursor-pointer flex-col gap-1.5 bg-muted/40 px-3.5 py-2.5 text-left transition-colors hover:bg-muted/70 sm:flex-row sm:items-center sm:justify-between"
                              >
                                <div className="flex items-center gap-2">
                                  {periodExpanded ? (
                                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                  ) : (
                                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                  )}
                                  <span className="text-xs font-semibold">{period.label}</span>
                                  <span className="text-[11px] text-muted-foreground">
                                    {period.items.length} tagihan
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 pl-5 text-xs tabular-nums sm:pl-0">
                                  {period.unpaidTotal > 0 ? (
                                    <span className="font-medium text-warning">
                                      Belum bayar: {formatRupiah(period.unpaidTotal)}
                                    </span>
                                  ) : (
                                    <span className="font-medium text-success">
                                      {period.hasOpenBills
                                        ? "Menunggu verifikasi"
                                        : `Selesai (${formatRupiah(period.periodTotal)})`}
                                    </span>
                                  )}
                                </div>
                              </button>

                              {periodExpanded && (
                                <div className="space-y-2 border-t border-border p-3">
                                  {period.items.map((bill) => (
                                    <BillTableRow key={bill.id} bill={bill} />
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}