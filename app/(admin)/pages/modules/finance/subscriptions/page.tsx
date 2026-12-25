import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { SubscriptionsListView } from "./_components/list/subscriptions-list-view";

export const metadata: Metadata = {
  title: "Kelola Langganan",
};

async function SubscriptionsListContent() {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "iuran:read")) {
    return (
      <ForbiddenState
        title="Akses Langganan Ditolak"
        description="Anda tidak memiliki izin untuk melihat data langganan iuran."
      />
    );
  }

  return (
    <SubscriptionsListView canManage={hasPermission(user, "iuran:manage")} />
  );
}

export default function SubscriptionsListPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-96 animate-pulse rounded-xl border border-border bg-card" />
        </div>
      }
    >
      <SubscriptionsListContent />
    </Suspense>
  );
}
