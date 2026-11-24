import { Badge } from "@/components/ui/badge";
import type { RoleRow } from "../../_types/user-detail";
import { getStatusBadgeVariant } from "../../_utils/user-formatters";
import { DETAIL_ROW_CLASS, DetailTableCard } from "./detail-table-card";

export function UserRoleTable({ rows }: { rows: RoleRow[] }) {
  return (
    <DetailTableCard
      title="Penugasan Peran & Wilayah"
      columns={["Peran", "Scope", "Periode", "Status"]}
      minWidth="min-w-135"
    >
      {rows.map((role) => (
        <tr key={role.id} className={DETAIL_ROW_CLASS}>
          <td className="px-4 py-3 font-medium">{role.roleName}</td>
          <td className="px-4 py-3 text-muted-foreground">{role.scope}</td>
          <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
            {role.period}
          </td>
          <td className="px-4 py-3">
            <Badge variant={getStatusBadgeVariant(role.status)}>
              {role.status}
            </Badge>
          </td>
        </tr>
      ))}
    </DetailTableCard>
  );
}
