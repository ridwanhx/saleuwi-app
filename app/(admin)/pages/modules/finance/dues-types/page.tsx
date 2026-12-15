import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { DuesTypeListView } from "./_components/list/dues-type-list-view";

export const metadata: Metadata = {
  title: "Jenis & Tarif Iuran",
};

async function DuesTypeListContent() {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "iuran:read")) {
    return (
      <ForbiddenState
        title="Akses Jenis & Tarif Iuran Ditolak"
        description="Halaman ini hanya dapat diakses oleh pengurus yang berwenang mengelola iuran."
      />
    );
  }

  const canManage = hasPermission(user, "iuran:manage");
  return <DuesTypeListView canManage={canManage} />;
}

export default function DuesTypeListPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-96 animate-pulse rounded-xl border border-border bg-card" />
        </div>
      }
    >
      <DuesTypeListContent />
    </Suspense>
  );
}
