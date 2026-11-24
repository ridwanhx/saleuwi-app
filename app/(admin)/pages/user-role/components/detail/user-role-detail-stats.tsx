import { UserRoleDetailData } from "../../_types/user-role-detail";
import { formatDateId, formatLevelScope } from "../../_utils/user-role-formatters";

interface UserRoleDetailStatsProps {
  detail: UserRoleDetailData;
}

export function UserRoleDetailStats({ detail }: UserRoleDetailStatsProps) {
  const historyCount = detail.riwayatPenugasan?.length ?? 0;

  const stats = [
    {
      label: "Status Penugasan",
      value: detail.isAktif ? "Aktif" : "Nonaktif / Dicabut",
    },
    {
      label: "Level Scope",
      value: formatLevelScope(detail.role.levelScope),
    },
    {
      label: "Berlaku Sejak",
      value: formatDateId(detail.berlakuMulai),
    },
    {
      label: "Total Riwayat Role User",
      value: historyCount,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-lg border p-3.5">
          <p className="text-xs text-neutral-500">{stat.label}</p>
          <p className="mt-1 text-base font-semibold text-neutral-900">
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}