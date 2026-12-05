import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { UserListView } from "./_components/list/user-list-view";

export const metadata: Metadata = {
  title: "Users",
};

async function UserListContent() {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "users:read")) {
    return (
      <ForbiddenState
        title="Akses Manajemen User Ditolak"
        description="Halaman ini hanya dapat diakses oleh Ketua RW dan Ketua RT."
      />
    );
  }

  const canManage = hasPermission(user, "users:manage");
  return <UserListView canManage={canManage} />;
}

export default function UserListPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-96 animate-pulse rounded-xl border border-border bg-card" />
        </div>
      }
    >
      <UserListContent />
    </Suspense>
  );
}