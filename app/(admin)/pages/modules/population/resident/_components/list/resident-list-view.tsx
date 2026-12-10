"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { useReferences } from "../../_hooks/use-references";
import { useResidentFilters } from "../../_hooks/use-resident-filters";
import { useGroupedResidents } from "../../_hooks/use-residents";
import type { Resident } from "../../_types/resident";
import { ChangeStatusModal } from "../modals/change-status-modal";
import { CreateResidentModal } from "../modals/create-resident-modal";
import { EditResidentModal } from "../modals/edit-resident-modal";
import { ResidentFeedbackBanner } from "./resident-feedback-banner";
import { ResidentFiltersBar } from "./resident-filters-bar";
import { ResidentListHeader } from "./resident-list-header";
import { ResidentPagination } from "./resident-pagination";
import { ResidentTable } from "./resident-table";
import { ResidentStatsGrid } from "./resident-stats-grid";

/** Komposisi halaman daftar warga: state & logika ada di _hooks, tampilan di komponen anak. */
export function ResidentListView() {
  const filters = useResidentFilters();
  const data = useGroupedResidents(filters.params);
  const { references, reload: reloadReferences } = useReferences();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingResident, setEditingResident] = useState<Resident | null>(null);
  const [statusTarget, setStatusTarget] = useState<Resident | null>(null);

  // Referensi dimuat sekali saat halaman dibuka; bila masih kosong (gagal / seeder baru dijalankan),
  // coba lagi setiap form dibuka supaya tidak perlu reload halaman.
  const ensureReferences = () => {
    if (references.agama.length === 0) reloadReferences();
  };
  const openCreate = () => {
    ensureReferences();
    setIsCreateOpen(true);
  };
  const openEdit = (resident: Resident) => {
    ensureReferences();
    setEditingResident(resident);
  };

  /** Setelah mutasi: tampilkan pesan lalu muat ulang halaman aktif. */
  const handleMutated = (message: string) => {
    data.notify("success", message);
    data.refresh();
  };

  return (
    <div className="space-y-6">
      <ResidentListHeader
        loading={data.loading}
        onRefresh={() => data.refresh()}
        onCreate={openCreate}
      />

      <ResidentStatsGrid
        groups={data.groups}
        total={data.total}
        loading={data.loading}
      />

      <Card>
        <CardContent className="p-5">
          <ResidentFiltersBar
            query={filters.query}
            statusFilter={filters.statusFilter}
            kkStatusFilter={filters.kkStatusFilter}
            hasActiveFilter={filters.hasActiveFilter}
            onQueryChange={filters.setQuery}
            onStatusChange={filters.setStatusFilter}
            onKkStatusChange={filters.setKkStatusFilter}
            onResetFilters={filters.reset}
          />
          <ResidentFeedbackBanner banner={data.banner} onDismiss={data.dismissBanner} />
        </CardContent>

        <CardContent className="p-0">
          <ResidentTable
            groups={data.groups}
            loading={data.loading}
            hasActiveFilter={filters.hasActiveFilter}
            onEditOne={openEdit}
            onChangeStatusOne={setStatusTarget}
            onResetFilters={filters.reset}
          />
        </CardContent>

        {!data.loading && (
          <ResidentPagination
            page={filters.page}
            pageSize={filters.pageSize}
            totalItems={data.total}
            onPageChange={filters.setPage}
          />
        )}
      </Card>

      <CreateResidentModal
        open={isCreateOpen}
        references={references}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => handleMutated("Warga berhasil ditambahkan.")}
      />
      <EditResidentModal
        open={Boolean(editingResident)}
        resident={editingResident}
        references={references}
        onClose={() => setEditingResident(null)}
        onSuccess={() => handleMutated("Data warga berhasil diperbarui.")}
      />
      {/* Di-mount hanya saat ada target: state form selalu mulai bersih per warga. */}
      {statusTarget && (
        <ChangeStatusModal
          key={statusTarget.id}
          target={statusTarget}
          onClose={() => setStatusTarget(null)}
          onSuccess={handleMutated}
        />
      )}
    </div>
  );
}