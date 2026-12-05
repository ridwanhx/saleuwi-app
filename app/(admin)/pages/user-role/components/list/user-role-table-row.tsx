import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Ban, Eye, Pencil, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { USER_ROLE_ROUTES } from "../../_constants/user-role";
import type { UserRoleItem } from "../../_types/user-role";
import { formatDateId, formatWilayahScope } from "../../_utils/user-role-formatters";
import { UserRoleScopeBadge } from "./user-role-scope-badge";

const ACTION_BASE =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors";
const ACTION_DEFAULT = cn(ACTION_BASE, "hover:bg-muted hover:text-foreground");
const ACTION_DANGER = cn(ACTION_BASE, "hover:bg-destructive/10 hover:text-destructive");

type UserRoleTableRowProps = {
  item: UserRoleItem;
  selected: boolean;
  canManage?: boolean;
  onToggle: (id: string) => void;
  onEdit?: (item: UserRoleItem) => void;
  onRevoke?: (item: UserRoleItem) => void;
};

export function UserRoleTableRow({
  item,
  selected,
  canManage = false,
  onToggle,
  onEdit,
  onRevoke,
}: UserRoleTableRowProps) {
  const title = item.role.nama ?? item.role.kode ?? "-";
  const detailHref = USER_ROLE_ROUTES.detail(item.id);

  return (
    <tr
      className={cn(
        "border-b border-border last:border-0",
        selected ? "bg-muted/60" : "hover:bg-muted/50",
      )}
    >
      {canManage && (
        <td className="px-4 py-3">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={selected}
            onChange={() => onToggle(item.id)}
            aria-label={`Select ${title}`}
          />
        </td>
      )}

      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-500 to-blue-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <Link
              href={detailHref}
              className="block truncate text-left font-medium transition-colors hover:text-primary"
            >
              {title}
            </Link>
            <p className="text-xs text-muted-foreground">ID: {item.id.slice(0, 8)}...</p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3">
        <UserRoleScopeBadge scope={item.role.levelScope} />
      </td>

      <td className="px-4 py-3 text-xs">{formatWilayahScope(item)}</td>

      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
        {formatDateId(item.berlakuMulai)} - {formatDateId(item.berlakuSampai)}
      </td>

      <td className="px-4 py-3">
        <Badge variant={item.isAktif ? "success" : "warning"}>
          {item.isAktif ? "AKTIF" : "DICABUT"}
        </Badge>
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <Link href={detailHref} aria-label="View" className={ACTION_DEFAULT}>
            <Eye className="h-4 w-4" />
          </Link>
          {canManage && onEdit && (
            <button
              type="button"
              onClick={() => onEdit(item)}
              aria-label="Edit"
              className={ACTION_DEFAULT}
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {canManage && item.isAktif && onRevoke && (
            <button
              type="button"
              onClick={() => onRevoke(item)}
              aria-label="Cabut role"
              className={ACTION_DANGER}
            >
              <Ban className="h-4 w-4" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}