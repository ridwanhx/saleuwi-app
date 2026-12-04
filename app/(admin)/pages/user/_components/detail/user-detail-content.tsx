import { retrieveUserById } from "@/services/user/retrieve-user-by-id";
import { notFound } from "next/navigation";
import type { UserDetail } from "../../_types/user-detail";
import { mapUserDetail } from "../../_utils/user-detail-mapper";
import { UserActivityTable } from "./user-activity-table";
import { UserDetailStats } from "./user-detail-stats";
import { UserProfileCard } from "./user-profile-card";
import { UserRoleTable } from "./user-role-table";

export async function UserDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let user: UserDetail;
  try {
    user = await retrieveUserById(id);
  } catch (error) {
    if (error instanceof Error && error.message === "USER_NOT_FOUND") notFound();
    throw error;
  }

  const detail = mapUserDetail(user);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <UserProfileCard detail={detail} />

      <div className="min-w-0 space-y-6 lg:col-span-2">
        <UserDetailStats activeRoles={user.userRoles.length} />
        <UserRoleTable rows={detail.roleRows} />
        <UserActivityTable />
      </div>
    </div>
  );
}
