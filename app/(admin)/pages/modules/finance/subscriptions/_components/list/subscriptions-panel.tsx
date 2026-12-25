"use client";

import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Repeat, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import {
  SUBSCRIPTION_PAGE_SIZE,
  SUBSCRIPTION_STATUSES,
  SUBSCRIPTION_STATUS_FILTER_OPTIONS,
} from "../../_constants/subscriptions";
import { useListFilters } from "../../_hooks/use-list-filters";
import { usePagedList } from "../../_hooks/use-paged-list";
import { useStatusCounts } from "../../_hooks/use-status-counts";
import { subscriptionApi } from "../../_services/subscriptions-api";
import type { DuesTypeOption, Subscription } from "../../_types/subscriptions";
import { StopSubscriptionModal } from "../modals/stop-subscription-modal";
import { SubscribeModal } from "../modals/subscribe-modal";
import { SubscriptionsFeedbackBanner } from "./subscriptions-feedback-banner";
import { SubscriptionsFiltersBar } from "./subscriptions-filters-bar";
import { SubscriptionsPagination } from "./subscriptions-pagination";
import { SubscriptionsStatsGrid } from "./subscriptions-stats-grid";
import { SubscriptionsToolbar } from "./subscriptions-toolbar";
import { SubscriptionTable } from "./subscription-table";
import { SubscriptionsListHeader } from "./subscriptions-list-header";

type SubscriptionsPanelProps = {
  canManage: boolean;
  duesTypes: DuesTypeOption[];
};

export function SubscriptionsPanel({ canManage, duesTypes }: SubscriptionsPanelProps) {
  const filters = useListFilters();
  const data = usePagedList<Subscription>(subscriptionApi.list, filters.query, "langganan");

  const [statsVersion, setStatsVersion] = useState(0);
  const statsBase = useMemo(
    () => ({
      jenisIuranId: filters.query.jenisIuranId,
      search: filters.query.search,
    }),
    [filters.query.jenisIuranId, filters.query.search],
  );
  const counts = useStatusCounts(subscriptionApi.list, statsBase, SUBSCRIPTION_STATUSES, statsVersion);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [stopTarget, setStopTarget] = useState<Subscription | null>(null);
  const activeDuesTypes = useMemo(() => duesTypes.filter((d) => d.isAktif), [duesTypes]);

  const reload = () => {
    data.refresh(false);
    setStatsVersion((v) => v + 1);
  };

  const handleRefresh = async () => {
    await data.refresh(true);
    setStatsVersion((v) => v + 1);
  };

  const handleSuccess = (message: string) => {
    data.notify("success", message);
    reload();
  };

  const aktif = counts.AKTIF ?? 0;
  const berhenti = counts.BERHENTI ?? 0;
  const stats = [
    {
      title: "Total Langganan",
      value: aktif + berhenti,
      icon: <Repeat className="h-4 w-4" />,
      variant: "primary" as const,
    },
    {
      title: "Aktif",
      value: aktif,
      icon: <CheckCircle2 className="h-4 w-4" />,
      variant: "success" as const,
    },
    {
      title: "Berhenti",
      value: berhenti,
      icon: <XCircle className="h-4 w-4" />,
      variant: "warning" as const,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <SubscriptionsListHeader />
        <SubscriptionsToolbar
          loading={data.loading}
          action={canManage ? { label: "Tambah Langganan", onClick: () => setIsCreateOpen(true) } : undefined}
          onRefresh={handleRefresh}
        />
      </div>

      <SubscriptionsStatsGrid stats={stats} />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <SubscriptionsFiltersBar
            status={filters.status}
            statusOptions={SUBSCRIPTION_STATUS_FILTER_OPTIONS}
            jenisIuranId={filters.jenisIuranId}
            duesTypes={duesTypes}
            search={filters.search}
            onSearchChange={filters.setSearch}
            searchPlaceholder="Cari nama warga atau jenis iuran..."
            hasActiveFilter={filters.hasActiveFilter}
            onStatusChange={filters.setStatus}
            onJenisIuranChange={filters.setJenisIuran}
            onResetFilters={filters.reset}
          />

          <SubscriptionsFeedbackBanner banner={data.banner} onDismiss={data.dismissBanner} />
        </CardContent>

        <CardContent className="p-0">
          <SubscriptionTable
            subscriptions={data.items}
            loading={data.loading}
            hasActiveFilter={filters.hasActiveFilter}
            canManage={canManage}
            onStop={setStopTarget}
            onResetFilters={filters.reset}
          />
        </CardContent>

        {!data.loading && (
          <SubscriptionsPagination
            page={filters.page}
            pageSize={SUBSCRIPTION_PAGE_SIZE}
            totalItems={data.total}
            onPageChange={filters.setPage}
          />
        )}
      </Card>

      {canManage && (
        <>
          <SubscribeModal
            open={isCreateOpen}
            duesTypes={activeDuesTypes}
            onClose={() => setIsCreateOpen(false)}
            onSuccess={handleSuccess}
          />
          <StopSubscriptionModal
            open={Boolean(stopTarget)}
            target={stopTarget}
            onClose={() => setStopTarget(null)}
            onSuccess={handleSuccess}
          />
        </>
      )}
    </div>
  );
}