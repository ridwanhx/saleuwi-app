import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { AuditLogListView } from "./_components/list/audit-log-list-view";

export const metadata: Metadata = {
  title: "Log Aktivitas",
};

async function AuditLogListContent() {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "audit:read")) {
    return (
      <ForbiddenState
        title="Akses Log Aktivitas Ditolak"
        description="Anda tidak memiliki izin untuk melihat log aktivitas."
      />
    );
  }

  return <AuditLogListView />;
}

export default function AuditLogListPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-96 animate-pulse rounded-xl border border-border bg-card" />
        </div>
      }
    >
      <AuditLogListContent />
    </Suspense>
  );
}
