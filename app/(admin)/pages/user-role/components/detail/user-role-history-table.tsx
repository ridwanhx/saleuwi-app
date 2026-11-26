import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { UserRoleItem } from "../../_types/user-role";
import { formatDateId, formatWilayahScope } from "../../_utils/user-role-formatters";
import { DETAIL_ROW_CLASS, DetailTableCard } from "./detail-table-card";
import { UserRoleScopeBadge } from "../list/user-role-scope-badge";

// Data berasal dari server component, jadi tanggal masih bertipe Date.
export type HistoryRow = Pick<UserRoleItem, "id" | "role" | "rw" | "rt" | "isAktif"> & {
  berlakuMulai: Date | string;
  berlakuSampai: Date | string | null;
};

type UserRoleHistoryTableProps = {
  rows: HistoryRow[];
  currentId: string;
};

export function UserRoleHistoryTable({ rows, currentId }: UserRoleHistoryTableProps) {
  return (
    <DetailTableCard
      title="Riwayat Penugasan Role User"
      columns={["Peran", "Scope", "Wilayah", "Periode", "Status"]}
      minWidth="min-w-170"
    >
      {rows.map((row) => (
        <tr
          key={row.id}
          className={cn(DETAIL_ROW_CLASS, row.id === currentId && "bg-muted/60")}
        >
          <td className="px-4 py-3 font-medium">{row.role.nama ?? row.role.kode ?? "-"}</td>
          <td className="px-4 py-3">
            <UserRoleScopeBadge scope={row.role.levelScope} />
          </td>
          <td className="px-4 py-3 text-muted-foreground">{formatWilayahScope(row)}</td>
          <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
            {formatDateId(row.berlakuMulai)} – {formatDateId(row.berlakuSampai)}
          </td>
          <td className="px-4 py-3">
            <Badge variant={row.isAktif ? "success" : "warning"}>
              {row.isAktif ? "AKTIF" : "DICABUT"}
            </Badge>
          </td>
        </tr>
      ))}
    </DetailTableCard>
  );
}
