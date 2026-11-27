import { retrieveUserRoleDetail } from "@/services/user-role/retrieve-user-role-detail";
import { notFound } from "next/navigation";
import { UserRoleDetailStats } from "./user-role-detail-stats";
import { UserRoleHistoryTable } from "./user-role-history-table";
import { UserRoleProfileCard } from "./user-role-profile-card";

export async function UserRoleDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const detail = await retrieveUserRoleDetail(id).catch((error) => {
    if (error instanceof Error && error.message === "INVALID_USER_ROLE_ID") return null;
    throw error;
  });
  if (!detail) notFound();

  const { record, riwayat } = detail;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <UserRoleProfileCard record={record} />

      <div className="min-w-0 space-y-6 lg:col-span-2">
        <UserRoleDetailStats
          total={riwayat.length}
          active={riwayat.filter((r) => r.isAktif).length}
        />
        <UserRoleHistoryTable rows={riwayat} currentId={record.id} />
      </div>
    </div>
  );
}
