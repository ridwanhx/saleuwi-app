"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, Repeat } from "lucide-react";
import { Fragment, useState } from "react";
import type { KartuKeluargaSummary, Subscription } from "../../_types/subscriptions";
import { formatRupiah } from "../../_utils/subscriptions-formatters";
import { KkCell } from "./kk-cell";
import { SubscriptionTableRow } from "./subscription-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";

type KkSubscriptionGroup = {
  kkId: string;
  kk: KartuKeluargaSummary;
  activeCount: number;
  stoppedCount: number;
  monthlyTotal: number;
  items: Subscription[];
};

function groupByKk(subscriptions: Subscription[]): KkSubscriptionGroup[] {
  const map = new Map<string, KkSubscriptionGroup>();

  for (const sub of subscriptions) {
    let group = map.get(sub.kkId);
    if (!group) {
      group = {
        kkId: sub.kkId,
        kk: sub.kartuKeluarga,
        activeCount: 0,
        stoppedCount: 0,
        monthlyTotal: 0,
        items: [],
      };
      map.set(sub.kkId, group);
    }

    group.items.push(sub);
    if (sub.status === "AKTIF") {
      group.activeCount += 1;
      group.monthlyTotal += sub.tarifIuran.nominal;
    } else {
      group.stoppedCount += 1;
    }
  }

  return Array.from(map.values());
}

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
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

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

  const groups = groupByKk(subscriptions);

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

  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className={cn(TH, "w-10")} aria-label="Expand" />
            <th className={TH}>KK / Kepala Keluarga</th>
            <th className={TH}>Langganan</th>
            <th className={cn(TH, "text-right")}>Total / Bulan</th>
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
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 font-medium",
                          group.activeCount > 0
                            ? "bg-success/10 text-success"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {group.activeCount} aktif
                      </span>
                      {group.stoppedCount > 0 && (
                        <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-muted-foreground">
                          {group.stoppedCount} berhenti
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums">
                    {formatRupiah(group.monthlyTotal)}
                  </td>
                </tr>

                {expanded && (
                  <tr className="border-b border-border bg-muted/25">
                    <td colSpan={4} className="px-4 py-3 sm:pl-12">
                      <div className="space-y-2">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                          Daftar Langganan Iuran ({group.items.length})
                        </p>
                        {group.items.map((subscription) => (
                          <SubscriptionTableRow
                            key={subscription.id}
                            subscription={subscription}
                            canManage={canManage}
                            onStop={onStop}
                          />
                        ))}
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