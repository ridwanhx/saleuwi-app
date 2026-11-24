import { Suspense } from "react";
import { UserRoleListView } from "./components/list/user-role-list-view";

interface UserRolePageProps {
  searchParams: Promise<{ userId?: string }>;
}

async function UserRolePageContent({ searchParams }: UserRolePageProps) {
  const { userId } = await searchParams;
  return <UserRoleListView userId={userId ?? ""} />;
}

export default function UserRolePage({ searchParams }: UserRolePageProps) {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-neutral-500">Memuat halaman...</div>}>
      <UserRolePageContent searchParams={searchParams} />
    </Suspense>
  );
}