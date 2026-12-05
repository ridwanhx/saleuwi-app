"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { useKartuKeluarga } from "../../_hooks/use-civil-registry";
import { useKkFilters } from "../../_hooks/use-kk-filters";
import { useKkStats } from "../../_hooks/use-kk-stats";
import { useSelection } from "../../_hooks/use-selection";
import type {
  KartuKeluarga,
  KkStatus,
  StatusFilterId,
} from "../../_types/civil-registry";
import { normalizeKkStatus } from "../../_utils/kk-formatters";
import { CreateKkModal } from "../modals/create-kk-modal";
import { DeactivateKkModal } from "../modals/deactivate-kk-modal";
import { EditKkModal } from "../modals/edit-kk-modal";
import { KkBatchBar } from "./kk-batch-bar";
import { KkFeedbackBanner } from "./kk-feedback-banner";
import { KkFiltersBar } from "./kk-filters-bar";
import { KkListHeader } from "./kk-list-header";
import { KkPagination } from "./kk-pagination";
import { KkStatsGrid } from "./kk-stats-grid";
import { KkTable } from "./kk-table";

export function KkListView({ canManage = false }: { canManage?: boolean }) {
  const filters = useKkFilters();
  const data = useKartuKeluarga({
    search: filters.search,
    status: filters.statusFilter,
    page: filters.page,
    pageSize: filters.pageSize,
  });
  const stats = useKkStats();
  const selection = useSelection();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingKk, setEditingKk] = useState<KartuKeluarga | null>(null);
  const [deactivateTargets, setDeactivateTargets] = useState<KartuKeluarga[]>(
    [],
  );

  const { page, setPage } = filters;
  const totalPages = Math.max(1, Math.ceil(data.total / filters.pageSize));

  // Halaman terakhir bisa kosong setelah data berkurang: mundur ke halaman valid.
  useEffect(() => {
    if (!data.loading && page > totalPages) setPage(totalPages);
  }, [data.loading, page, totalPages, setPage]);

  const reloadAll = async (isRefresh = false) => {
    const ok = await data.refresh(isRefresh);
    void stats.reload();
    return ok;
  };

  const handleRefresh = async () => {
    if (await reloadAll(true)) selection.clear();
  };

  // Seleksi hanya berlaku untuk halaman/filter yang sedang tampil.
  const handlePageChange = (next: number) => {
    selection.clear();
    setPage(next);
  };
  const handleQueryChange = (value: string) => {
    selection.clear();
    filters.setQuery(value);
  };
  const handleStatusFilterChange = (value: StatusFilterId) => {
    selection.clear();
    filters.setStatusFilter(value);
  };
  const handleResetFilters = () => {
    selection.clear();
    filters.reset();
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) selection.set(data.items.map((kk) => kk.id));
    else selection.clear();
  };

  // Hanya KK aktif yang bisa dinonaktifkan (KK nonaktif akan ditolak API).
  const handleBatchDeactivate = () => {
    const targets = data.items.filter(
      (kk) =>
        selection.selected.has(kk.id) &&
        normalizeKkStatus(kk.status) === "AKTIF",
    );
    if (targets.length === 0) {
      data.notify(
        "error",
        "Hanya kartu keluarga berstatus aktif yang dapat dinonaktifkan.",
      );
      return;
    }
    setDeactivateTargets(targets);
  };

  // Aktif -> Nonaktif butuh alasan (modal); Nonaktif -> Aktif langsung.
  const handleStatusChange = async (id: string, next: KkStatus) => {
    const kk = data.items.find((item) => item.id === id);
    if (!kk || normalizeKkStatus(kk.status) === next) return;

    if (next === "NONAKTIF") {
      setDeactivateTargets([kk]);
      return;
    }
    if (await data.reactivate(id)) void reloadAll();
  };

  const handleDeactivateSuccess = (ids: string[], message: string) => {
    data.notify("success", message);
    selection.remove(ids);
    // Nonaktif parsial: target yang sudah berhasil jangan ikut dikirim ulang saat retry.
    setDeactivateTargets((prev) => prev.filter((kk) => !ids.includes(kk.id)));
    void reloadAll();
  };

  return (
    <div className="space-y-6">
      <KkListHeader
        loading={data.loading}
        canManage={canManage}
        onRefresh={handleRefresh}
        onCreate={canManage ? () => setIsCreateOpen(true) : undefined}
      />

      <KkStatsGrid
        total={stats.total}
        aktif={stats.aktif}
        nonaktif={stats.nonaktif}
      />

      <Card>
        <CardContent className="p-5">
          <KkFiltersBar
            query={filters.query}
            statusFilter={filters.statusFilter}
            hasActiveFilter={filters.hasActiveFilter}
            onQueryChange={handleQueryChange}
            onStatusChange={handleStatusFilterChange}
            onResetFilters={handleResetFilters}
          />
          <KkFeedbackBanner
            banner={data.banner}
            onDismiss={data.dismissBanner}
          />
        </CardContent>

        <CardContent className="p-0">
          {canManage && (
            <KkBatchBar
              selectedCount={selection.selected.size}
              onBatchDeactivate={handleBatchDeactivate}
            />
          )}
          <KkTable
            items={data.items}
            loading={data.loading}
            hasActiveFilter={filters.hasActiveFilter}
            selectedIds={selection.selected}
            updatingStatusId={data.updatingStatusId}
            canManage={canManage}
            onSelectAll={handleSelectAll}
            onToggleOne={selection.toggle}
            onStatusChange={canManage ? handleStatusChange : undefined}
            onEditOne={canManage ? setEditingKk : undefined}
            onDeactivateOne={
              canManage ? (kk) => setDeactivateTargets([kk]) : undefined
            }
            onResetFilters={handleResetFilters}
          />
        </CardContent>

        {!data.loading && (
          <KkPagination
            page={Math.min(page, totalPages)}
            pageSize={filters.pageSize}
            totalItems={data.total}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </Card>

      {canManage && (
        <>
          <CreateKkModal
            open={isCreateOpen}
            onClose={() => setIsCreateOpen(false)}
            onSuccess={() => {
              data.notify("success", "Kartu keluarga berhasil ditambahkan.");
              void reloadAll();
            }}
          />
          <EditKkModal
            open={Boolean(editingKk)}
            kk={editingKk}
            onClose={() => setEditingKk(null)}
            onSuccess={() => {
              data.notify("success", "Data kartu keluarga berhasil diperbarui.");
              void reloadAll();
            }}
          />
          <DeactivateKkModal
            open={deactivateTargets.length > 0}
            targets={deactivateTargets}
            onClose={() => setDeactivateTargets([])}
            onSuccess={handleDeactivateSuccess}
          />
        </>
      )}
    </div>
  );
}