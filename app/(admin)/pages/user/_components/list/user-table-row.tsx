import { cn } from "@/lib/utils";
import {
  Eye,
  Mail,
  Pencil,
  Phone,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { USER_ROUTES } from "../../_constants/user";
import type { User, UserStatus } from "../../_types/user";
import { formatDate, getUserTitle } from "../../_utils/user-formatters";
import { UserStatusSelect } from "./user-status-select";

const ACTION_BASE =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors";
const ACTION_DEFAULT = cn(ACTION_BASE, "hover:bg-muted hover:text-foreground");
const ACTION_DANGER = cn(
  ACTION_BASE,
  "hover:bg-destructive/10 hover:text-destructive",
);

const empty = <span className="text-muted-foreground">-</span>;

type UserTableRowProps = {
  user: User;
  selected: boolean;
  updatingStatus: boolean;
  onToggle: (id: string) => void;
  onStatusChange: (id: string, next: UserStatus) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
};

export function UserTableRow({
  user,
  selected,
  updatingStatus,
  onToggle,
  onStatusChange,
  onEdit,
  onDelete,
}: UserTableRowProps) {
  const title = getUserTitle(user);
  const detailHref = USER_ROUTES.detail(user.id);

  return (
    <tr
      className={cn(
        "border-b border-border last:border-0",
        selected ? "bg-muted/60" : "hover:bg-muted/50",
      )}
    >
      <td className="px-4 py-3">
        <input
          type="checkbox"
          className="h-4 w-4 accent-primary"
          checked={selected}
          onChange={() => onToggle(user.id)}
          aria-label={`Select ${title}`}
        />
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-500 to-blue-600 text-white">
            <UserIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <Link
              href={detailHref}
              className="block truncate text-left font-medium transition-colors hover:text-primary"
            >
              {title}
            </Link>
            <p className="text-xs text-muted-foreground">
              {user.wargaId ? `Warga ID: ${user.wargaId}` : `ID: ${user.id}`}
            </p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3 font-mono text-xs">{user.nik || empty}</td>

      <td className="px-4 py-3">
        <div className="flex flex-col gap-1 text-xs">
          <span className="inline-flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-muted-foreground" />
            {user.email || empty}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-muted-foreground" />
            {user.noHp || empty}
          </span>
        </div>
      </td>

      <td className="px-4 py-3 text-xs text-muted-foreground">
        {formatDate(user.lastLoginAt)}
      </td>

      <td className="px-4 py-3">
        <UserStatusSelect
          status={user.status}
          label={`Ubah status ${title}`}
          disabled={updatingStatus}
          onChange={(next) => onStatusChange(user.id, next)}
        />
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <Link href={detailHref} aria-label="View" className={ACTION_DEFAULT}>
            <Eye className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => onEdit(user)}
            aria-label="Edit"
            className={ACTION_DEFAULT}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(user)}
            aria-label="Delete"
            className={ACTION_DANGER}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
