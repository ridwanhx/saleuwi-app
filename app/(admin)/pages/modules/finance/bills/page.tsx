import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { BillsListView } from "./_components/list/bills-list-view";

export const metadata: Metadata = {
  title: "Langganan & Tagihan",
};

async function BillsListContent() {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "tagihan:read")) {
    return (
      <ForbiddenState
        title="Akses Tagihan Ditolak"
        description="Anda tidak memiliki izin untuk melihat data langganan dan tagihan iuran."
      />
    );
  }

  return (
    <BillsListView
      canManageBills={hasPermission(user, "tagihan:manage")}
      canReadSubscriptions={hasPermission(user, "iuran:read")}
      canManageSubscriptions={hasPermission(user, "iuran:manage")}
    />
  );
}

export default function BillsListPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-96 animate-pulse rounded-xl border border-border bg-card" />
        </div>
      }
    >
      <BillsListContent />
    </Suspense>
  );
}
