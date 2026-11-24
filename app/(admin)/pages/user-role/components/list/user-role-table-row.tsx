"use client";

import Link from "next/link";
import { UserRoleItem } from "../../_types/user-role";
import { formatDateId, formatWilayahScope } from "../../_utils/user-role-formatters";
import { UserRoleScopeBadge } from "./user-role-scope-badge";

interface UserRoleTableRowProps {
  item: UserRoleItem;
  selected: boolean;
  submitting?: boolean;
  onToggleSelect: (id: string) => void;
  onEdit?: (item: UserRoleItem) => void;
  onRevoke: (id: string) => void;
}

export function UserRoleTableRow({
  item,
  selected,
  submitting = false,
  onToggleSelect,
  onEdit,
  onRevoke,
}: UserRoleTableRowProps) {
  return (
    <tr className="border-b last:border-b-0 hover:bg-neutral-50/60">
      <td className="px-3 py-2.5">
        <input
          type="checkbox"
          checked={selected}
          onChange={() => onToggleSelect(item.id)}
          aria-label={`Pilih penugasan ${item.role.nama ?? item.role.kode ?? item.id}`}
        />
      </td>
      <td className="px-4 py-2.5 font-medium">
        {item.role.nama ?? item.role.kode ?? "-"}
      </td>
      <td className="px-4 py-2.5">
        <UserRoleScopeBadge scope={item.role.levelScope} />
      </td>
      <td className="px-4 py-2.5">{formatWilayahScope(item)}</td>
      <td className="px-4 py-2.5">
        {formatDateId(item.berlakuMulai)} - {formatDateId(item.berlakuSampai)}
      </td>
      <td className="px-4 py-2.5">
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
            item.isAktif
              ? "bg-emerald-50 text-emerald-700"
              : "bg-neutral-100 text-neutral-600"
          }`}
        >
          {item.isAktif ? "Aktif" : "Nonaktif"}
        </span>
      </td>
      <td className="px-4 py-2.5 text-right">
        <div className="inline-flex items-center gap-2">
          <Link
            href={`/user-role/detail/${item.id}`}
            className="rounded border px-2.5 py-1 text-xs hover:bg-neutral-50"
          >
            Detail
          </Link>

          {onEdit && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => onEdit(item)}
              className="rounded border px-2.5 py-1 text-xs hover:bg-neutral-50 disabled:opacity-50"
            >
              Edit
            </button>
          )}

          {item.isAktif && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => onRevoke(item.id)}
              className="rounded border border-red-300 px-2.5 py-1 text-xs text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              Cabut
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}