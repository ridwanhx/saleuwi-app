"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useMemo, useState } from "react";
import { usePrograms } from "../../_hooks/use-programs";
import { useRecipients } from "../../_hooks/use-recipients";
import type { Recipient } from "../../_types/social-assistance";
import { CreateRecipientModal } from "../modals/create-recipient-modal";
import { EditRecipientModal } from "../modals/edit-recipient-modal";
import { FeedbackBanner } from "../shared/feedback-banner";
import { Pagination } from "../shared/pagination";
import { RecipientFiltersBar } from "./recipient-filters-bar";
import { RecipientListHeader } from "./recipient-list-header";
import { RecipientTable } from "./recipient-table";
import { RecipientDetailModal } from "../modals/recipient-detail-modal";
import { RecipientSummaryCards } from "./recipient-summary-cards";

/** Komposisi halaman penerima bansos: state & logika ada di _hooks, tampilan di komponen anak. */
export function RecipientListView({ canManage = false }: { canManage?: boolean }) {
  const data = useRecipients();
  const { programs } = usePrograms();
  const activePrograms = useMemo(() => programs.filter((p) => p.isAktif), [programs]);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewingRecipient, setViewingRecipient] = useState<Recipient | null>(null);
  const [editingRecipient, setEditingRecipient] = useState<Recipient | null>(null);

  const handleRefresh = () => data.refresh(true);

  return (
    <div className="space-y-6">
      <RecipientListHeader
        loading={data.loading}
        canCreate={canManage}
        onRefresh={handleRefresh}
        onCreate={() => setIsCreateOpen(true)}
      />

      <RecipientSummaryCards
        items={data.items}
        totalItems={data.totalItems}
        activeProgramsCount={activePrograms.length}
        loading={data.loading}
      />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <RecipientFiltersBar
            query={data.query}
            programId={data.programId}
            statusFilter={data.statusFilter}
            programs={programs}
            hasActiveFilter={data.hasActiveFilter}
            onQueryChange={data.setQuery}
            onProgramChange={data.setProgramId}
            onStatusChange={data.setStatusFilter}
            onResetFilters={data.reset}
          />

          <FeedbackBanner banner={data.banner} onDismiss={data.dismissBanner} />
        </CardContent>

        <CardContent className="p-0">
          <RecipientTable
            recipients={data.items}
            loading={data.loading}
            hasActiveFilter={data.hasActiveFilter}
            updatingStatusId={data.updatingStatusId}
            canManage={canManage}
            onStatusChange={data.changeStatus}
            onViewOne={setViewingRecipient}
            onEditOne={setEditingRecipient}
            onResetFilters={data.reset}
          />
        </CardContent>

        {!data.loading && (
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            totalItems={data.totalItems}
            totalPages={data.totalPages}
            onPageChange={data.setPage}
          />
        )}
      </Card>

      {canManage && (
        <>
          <CreateRecipientModal
            open={isCreateOpen}
            programs={activePrograms}
            onClose={() => setIsCreateOpen(false)}
            onSuccess={handleRefresh}
          />
          <RecipientDetailModal
            recipient={viewingRecipient}
            onClose={() => setViewingRecipient(null)}
          />
          <EditRecipientModal
            open={Boolean(editingRecipient)}
            recipient={editingRecipient}
            onClose={() => setEditingRecipient(null)}
            onSuccess={handleRefresh}
          />
        </>
      )}
    </div>
  );
}
