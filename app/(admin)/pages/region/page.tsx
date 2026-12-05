import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { RegionListView } from "./_components/list/region-list-view";

export const metadata: Metadata = {
  title: "Manajemen Wilayah",
};

async function RegionListContent() {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "regions:read")) {
    return (
      <ForbiddenState
        title="Akses Manajemen Wilayah Ditolak"
        description="Halaman ini hanya dapat diakses oleh pengurus RT/RW."
      />
    );
  }

  const canManage = hasPermission(user, "regions:manage");
  return <RegionListView canManage={canManage} />;
}

export default function RegionListPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-96 animate-pulse rounded-xl border border-border bg-card" />
        </div>
      }
    >
      <RegionListContent />
    </Suspense>
  );
}