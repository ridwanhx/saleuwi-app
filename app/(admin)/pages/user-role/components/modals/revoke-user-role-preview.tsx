import type { UserRoleItem } from "../../_types/user-role";
import { formatDateId, formatLevelScope, formatWilayahScope } from "../../_utils/user-role-formatters";

const roleName = (item: UserRoleItem) => item.role.nama ?? item.role.kode ?? "-";

export function RevokeUserRolePreview({ targets }: { targets: UserRoleItem[] }) {
  if (targets.length === 0) return null;

  if (targets.length === 1) {
    const item = targets[0];
    const rows = [
      ["Role", roleName(item)],
      ["Scope", formatLevelScope(item.role.levelScope)],
      ["Wilayah", formatWilayahScope(item)],
      ["Masa berlaku", `${formatDateId(item.berlakuMulai)} – ${formatDateId(item.berlakuSampai)}`],
    ] as const;

    return (
      <div className="space-y-1 rounded-md border bg-muted/40 p-3 text-sm">
        {rows.map(([label, value]) => (
          <div key={label}>
            <span className="text-muted-foreground">{label}: </span>
            <span className="font-medium">{value}</span>
          </div>
        ))}
        <div className="pt-1 text-xs text-muted-foreground">ID: {item.id}</div>
      </div>
    );
  }

  return (
    <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-md border bg-muted/40 p-3 text-sm">
      {targets.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between gap-2 border-b pb-1.5 last:border-b-0 last:pb-0"
        >
          <span className="truncate font-medium">{roleName(item)}</span>
          <span className="shrink-0 text-xs text-muted-foreground">{formatWilayahScope(item)}</span>
        </div>
      ))}
    </div>
  );
}
