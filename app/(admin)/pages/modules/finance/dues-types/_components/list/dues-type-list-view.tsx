"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { useDuesTypeFilters } from "../../_hooks/use-dues-type-filters";
import { useDuesTypes } from "../../_hooks/use-dues-types";
import type { DuesType } from "../../_types/dues-type";
import { getRtOptions } from "../../_utils/dues-type-formatters";
import { CreateDuesTypeModal } from "../modals/create-dues-type-modal";
import { DeleteDuesTypeModal } from "../modals/delete-dues-type-modal";
import { EditDuesTypeModal } from "../modals/edit-dues-type-modal";
import { DuesTypeFeedbackBanner } from "./dues-type-feedback-banner";
import { DuesTypeFiltersBar } from "./dues-type-filters-bar";
import { DuesTypeListHeader } from "./dues-type-list-header";
import { DuesTypePagination } from "./dues-type-pagination";
import { DuesTypeStatsGrid } from "./dues-type-stats-grid";
import { DuesTypeTable } from "./dues-type-table";
import { duesTypeApi } from "../../_services/dues-type-api";

/** Komposisi halaman daftar jenis iuran: state & logika ada di _hooks, tampilan di komponen anak. */
export function DuesTypeListView({ canManage = false }: { canManage?: boolean }) {
  const data = useDuesTypes();
  const filters = useDuesTypeFilters(data.duesTypes);
  const [rtOptions, setRtOptions] = useState<Array<{ id: string; label: string }>>([]);

  useEffect(() => {
  if (!canManage) return;
  let active = true;

    duesTypeApi
      .listRts()
    .then((list) => {
      if (active) setRtOptions(list);
    })
    .catch(() => {
      // Fallback ke opsi dari data tabel jika gagal
      if (active) setRtOptions(getRtOptions(data.duesTypes));
    });

  return () => {
    active = false;
  };
}, [canManage, data.duesTypes]);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingDuesType, setEditingDuesType] = useState<DuesType | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DuesType | null>(null);

  return (
    <div className="space-y-6">
      <DuesTypeListHeader
        loading={data.loading}
        canCreate={canManage}
        onRefresh={() => data.refresh(true)}
        onCreate={() => setIsCreateOpen(true)}
      />

      <DuesTypeStatsGrid duesTypes={data.duesTypes} />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <DuesTypeFiltersBar
            query={filters.query}
            statusFilter={filters.statusFilter}
            hasActiveFilter={filters.hasActiveFilter}
            onQueryChange={filters.setQuery}
            onStatusChange={filters.setStatusFilter}
            onResetFilters={filters.reset}
          />

          <DuesTypeFeedbackBanner banner={data.banner} onDismiss={data.dismissBanner} />
        </CardContent>

        <CardContent className="p-0">
          <DuesTypeTable
            duesTypes={filters.items}
            loading={data.loading}
            hasActiveFilter={filters.hasActiveFilter}
            canManage={canManage}
            onEditOne={setEditingDuesType}
            onDeleteOne={setDeleteTarget}
            onResetFilters={filters.reset}
          />
        </CardContent>

        {!data.loading && (
          <DuesTypePagination
            page={filters.page}
            pageSize={filters.pageSize}
            totalItems={filters.totalItems}
            totalPages={filters.totalPages}
            onPageChange={filters.setPage}
          />
        )}
      </Card>

      {canManage && (
        <>
          <CreateDuesTypeModal
            open={isCreateOpen}
            rtOptions={rtOptions}
            onClose={() => setIsCreateOpen(false)}
            onSuccess={() => data.refresh(true)}
          />
          <EditDuesTypeModal
            open={Boolean(editingDuesType)}
            duesType={editingDuesType}
            onClose={() => setEditingDuesType(null)}
            onSuccess={data.mergeDuesType}
          />
          <DeleteDuesTypeModal
            open={Boolean(deleteTarget)}
            target={deleteTarget}
            onClose={() => setDeleteTarget(null)}
            onSuccess={data.removeDuesType}
          />
        </>
      )}
    </div>
  );
}
