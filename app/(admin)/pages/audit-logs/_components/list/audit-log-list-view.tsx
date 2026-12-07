"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { useAuditLogs } from "../../_hooks/use-audit-logs";
import type { AuditLog } from "../../_types/audit-log";
import { AuditLogDetailModal } from "../modals/audit-log-detail-modal";
import { AuditLogFiltersBar } from "./audit-log-filters-bar";
import { AuditLogListHeader } from "./audit-log-list-header";
import { AuditLogPagination } from "./audit-log-pagination";
import { AuditLogTable } from "./audit-log-table";

/** Komposisi halaman log aktivitas: state & fetch ada di _hooks, tampilan di komponen anak. */
export function AuditLogListView() {
  const data = useAuditLogs();
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  return (
    <div className="space-y-6">
      <AuditLogListHeader loading={data.loading} onRefresh={data.refresh} />

      <Card>
        <CardContent className="pt-6">
          <AuditLogFiltersBar
            filters={data.filters}
            hasActiveFilter={data.hasActiveFilter}
            onFilterChange={data.setFilter}
            onResetFilters={data.resetFilters}
          />
        </CardContent>

        <CardContent className="p-0">
          <AuditLogTable
            logs={data.logs}
            loading={data.loading}
            error={data.error}
            hasActiveFilter={data.hasActiveFilter}
            onViewDetail={setSelectedLog}
            onRetry={data.refresh}
            onResetFilters={data.resetFilters}
          />
        </CardContent>

        {!data.loading && !data.error && (
          <AuditLogPagination meta={data.meta} onPageChange={data.setPage} />
        )}
      </Card>

      <AuditLogDetailModal log={selectedLog} onClose={() => setSelectedLog(null)} />
    </div>
  );
}
