"use client";

import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Clock, Hourglass, Receipt } from "lucide-react";
import { useMemo, useState } from "react";
import {
  BILL_PAGE_SIZE,
  BILL_STATUSES,
  BILL_STATUS_FILTER_OPTIONS,
} from "../../_constants/bills";
import { useListFilters } from "../../_hooks/use-list-filters";
import { usePagedList } from "../../_hooks/use-paged-list";
import { useStatusCounts } from "../../_hooks/use-status-counts";
import { billApi } from "../../_services/bills-api";
import type { Bill, DuesTypeOption } from "../../_types/bills";
import { GenerateBillsModal } from "../modals/generate-bills-modal";
import { BillTable } from "./bill-table";
import { BillsFeedbackBanner } from "./bills-feedback-banner";
import { BillsFiltersBar } from "./bills-filters-bar";
import { BillsPagination } from "./bills-pagination";
import { BillsStatsGrid } from "./bills-stats-grid";
import { BillsToolbar } from "./bills-toolbar";
import { BillsListHeader } from "./bills-list-header";

type BillsPanelProps = {
  canManage: boolean;
  duesTypes: DuesTypeOption[];
};

export function BillsPanel({ canManage, duesTypes }: BillsPanelProps) {
  const filters = useListFilters();
  const data = usePagedList<Bill>(billApi.list, filters.query, "tagihan");

  const [statsVersion, setStatsVersion] = useState(0);
  const statsBase = useMemo(
    () => ({
      periode: filters.query.periode,
      jenisIuranId: filters.query.jenisIuranId,
      search: filters.query.search,
    }),
    [filters.query.periode, filters.query.jenisIuranId, filters.query.search],
  );
  const counts = useStatusCounts(billApi.list, statsBase, BILL_STATUSES, statsVersion);

  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const activeDuesTypes = useMemo(() => duesTypes.filter((d) => d.isAktif), [duesTypes]);

  const handleRefresh = async () => {
    await data.refresh(true);
    setStatsVersion((v) => v + 1);
  };

  const handleGenerated = (message: string) => {
    data.notify("success", message);
    data.refresh(false);
    setStatsVersion((v) => v + 1);
  };

  const count = (status: (typeof BILL_STATUSES)[number]) => counts[status] ?? 0;
  const stats = [
    {
      title: "Total Tagihan",
      value: BILL_STATUSES.reduce((sum, status) => sum + count(status), 0),
      icon: <Receipt className="h-4 w-4" />,
      variant: "primary" as const,
    },
    {
      title: "Belum Bayar",
      value: count("BELUM_BAYAR"),
      icon: <Clock className="h-4 w-4" />,
      variant: "warning" as const,
    },
    {
      title: "Menunggu Verifikasi",
      value: count("MENUNGGU_VERIFIKASI"),
      icon: <Hourglass className="h-4 w-4" />,
      variant: "info" as const,
    },
    {
      title: "Lunas",
      value: count("LUNAS"),
      icon: <CheckCircle2 className="h-4 w-4" />,
      variant: "success" as const,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <BillsListHeader />
        <BillsToolbar
          loading={data.loading}
          action={canManage ? { label: "Generate Tagihan", onClick: () => setIsGenerateOpen(true) } : undefined}
          onRefresh={handleRefresh}
        />
      </div>

      <BillsStatsGrid stats={stats} />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <BillsFiltersBar
            status={filters.status}
            statusOptions={BILL_STATUS_FILTER_OPTIONS}
            periode={filters.periode}
            jenisIuranId={filters.jenisIuranId}
            duesTypes={duesTypes}
            search={filters.search}
            onSearchChange={filters.setSearch}
            searchPlaceholder="Cari nama warga atau jenis tagihan..."
            hasActiveFilter={filters.hasActiveFilter}
            onStatusChange={filters.setStatus}
            onPeriodeChange={filters.setPeriode}
            onJenisIuranChange={filters.setJenisIuran}
            onResetFilters={filters.reset}
          />

          <BillsFeedbackBanner banner={data.banner} onDismiss={data.dismissBanner} />
        </CardContent>

        <CardContent className="p-0">
          <BillTable
            bills={data.items}
            loading={data.loading}
            hasActiveFilter={filters.hasActiveFilter}
            onResetFilters={filters.reset}
          />
        </CardContent>

        {!data.loading && (
          <BillsPagination
            page={filters.page}
            pageSize={BILL_PAGE_SIZE}
            totalItems={data.total}
            onPageChange={filters.setPage}
          />
        )}
      </Card>

      {canManage && (
        <GenerateBillsModal
          open={isGenerateOpen}
          duesTypes={activeDuesTypes}
          onClose={() => setIsGenerateOpen(false)}
          onSuccess={handleGenerated}
        />
      )}
    </div>
  );
}