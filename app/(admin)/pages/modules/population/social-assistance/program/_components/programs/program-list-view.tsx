"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { useProgramFilters } from "../../_hooks/use-program-filters";
import { usePrograms } from "../../_hooks/use-programs";
import type { Program } from "../../_types/social-assistance";
import { CreateProgramModal } from "../modals/create-program-modal";
import { EditProgramModal } from "../modals/edit-program-modal";
import { ProgramDetailModal } from "../modals/program-detail-modal";
import { FeedbackBanner } from "../shared/feedback-banner";
import { ProgramFiltersBar } from "./program-filters-bar";
import { ProgramListHeader } from "./program-list-header";
import { ProgramStatsGrid } from "./program-stats-grid";
import { ProgramTable } from "./program-table";

export function ProgramListView({ canManage = false }: { canManage?: boolean }) {
  const data = usePrograms();
  const filters = useProgramFilters(data.programs);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewingProgram, setViewingProgram] = useState<Program | null>(null);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);

  const handleRefresh = () => data.refresh(true);

  return (
    <div className="space-y-6">
      <ProgramListHeader
        loading={data.loading}
        canCreate={canManage}
        onRefresh={handleRefresh}
        onCreate={() => setIsCreateOpen(true)}
      />

      <ProgramStatsGrid programs={data.programs} />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <ProgramFiltersBar
            query={filters.query}
            statusFilter={filters.statusFilter}
            hasActiveFilter={filters.hasActiveFilter}
            onQueryChange={filters.setQuery}
            onStatusChange={filters.setStatusFilter}
            onResetFilters={filters.reset}
          />

          <FeedbackBanner banner={data.banner} onDismiss={data.dismissBanner} />
        </CardContent>

        <CardContent className="p-0">
          <ProgramTable
            programs={filters.items}
            loading={data.loading}
            hasActiveFilter={filters.hasActiveFilter}
            canManage={canManage}
            onViewOne={setViewingProgram}
            onEditOne={setEditingProgram}
            onResetFilters={filters.reset}
          />
        </CardContent>
      </Card>

      <ProgramDetailModal
        open={Boolean(viewingProgram)}
        program={viewingProgram}
        onClose={() => setViewingProgram(null)}
      />

      {canManage && (
        <>
          <CreateProgramModal
            open={isCreateOpen}
            onClose={() => setIsCreateOpen(false)}
            onSuccess={handleRefresh}
          />
          <EditProgramModal
            open={Boolean(editingProgram)}
            program={editingProgram}
            onClose={() => setEditingProgram(null)}
            onSuccess={data.mergeProgram}
          />
        </>
      )}
    </div>
  );
}