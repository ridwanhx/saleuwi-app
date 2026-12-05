import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { UserRoleListView } from "./components/list/user-role-list-view";

export const metadata: Metadata = {
  title: "Manajemen Role User",
};

async function UserRolePageContent({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string }>;
}) {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "users:read")) {
    return (
      <ForbiddenState
        title="Akses Manajemen Role Ditolak"
        description="Halaman ini hanya dapat diakses oleh Ketua RW dan Ketua RT."
      />
    );
  }

  const { userId } = await searchParams;
  const canManage = hasPermission(user, "roles:assign");

  return <UserRoleListView userId={userId ?? ""} canManage={canManage} />;
}

export default function UserRolePage({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-neutral-500">Memuat halaman...</div>}>
      <UserRolePageContent searchParams={searchParams} />
    </Suspense>
  );
}