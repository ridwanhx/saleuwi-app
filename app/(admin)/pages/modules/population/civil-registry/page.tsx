import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { KkListView } from "./_components/list/kk-list-view";

export const metadata: Metadata = {
  title: "Kartu Keluarga",
};

async function KartuKeluargaListContent() {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "kk:read")) {
    return (
      <ForbiddenState
        title="Akses Kartu Keluarga Ditolak"
        description="Anda tidak memiliki izin untuk melihat data Kartu Keluarga."
      />
    );
  }

  const canManage = hasPermission(user, "kk:create");
  return <KkListView canManage={canManage} />;
}

export default function KartuKeluargaListPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-96 animate-pulse rounded-xl border border-border bg-card" />
        </div>
      }
    >
      <KartuKeluargaListContent />
    </Suspense>
  );
}