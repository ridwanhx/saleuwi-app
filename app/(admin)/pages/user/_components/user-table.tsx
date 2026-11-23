"use client";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { Eye, Mail, Pencil, Phone, Trash2, User as UserIcon } from "lucide-react";
import Link from "next/link";
import type { User } from "../_types/user";
import { formatDateTime, getStatusBadge, getUserTitle } from "../_utils/user-formatters";

type UserTableProps = {
  users: User[];
  loading: boolean;
  hasActiveFilter: boolean;
  selectedIds: Set<string>;
  onSelectAll: (checked: boolean) => void;
  onToggleOne: (id: string) => void;
  onEditOne: (id: string) => void;
  onDeleteOne: (id: string) => void;
  onResetFilters: () => void;
};

export function UserTable({
  users,
  loading,
  hasActiveFilter,
  selectedIds,
  onSelectAll,
  onToggleOne,
  onEditOne,
  onDeleteOne,
  onResetFilters,
}: UserTableProps) {
  if (loading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Memuat data user...</div>;
  }

  if (users.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<UserIcon className="h-8 w-8" />}
        title="Data user tidak ditemukan"
        description={
          hasActiveFilter
            ? "Coba ubah kata kunci pencarian atau filter status."
            : "Belum ada akun user yang terdaftar."
        }
        action={hasActiveFilter ? { label: "Reset filter", onClick: onResetFilters } : undefined}
      />
    );
  }

  const allSelected = users.length > 0 && users.every((u) => selectedIds.has(u.id));

  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="w-10 px-4 py-3">
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary"
                checked={allSelected}
                onChange={(e) => onSelectAll(e.target.checked)}
                aria-label="Select all"
              />
            </th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">
              Akun / Identitas
            </th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">NIK</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">
              Kontak
            </th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">
              Login Terakhir
            </th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
            <th className="py-3 pr-4 text-center font-medium text-muted-foreground">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const isSelected = selectedIds.has(user.id);
            const title = getUserTitle(user);
            const badge = getStatusBadge(user.status);

            return (
              <tr
                key={user.id}
                className={cn(
                  "border-b border-border last:border-0",
                  isSelected ? "bg-muted/60" : "hover:bg-muted/50",
                )}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-primary"
                    checked={isSelected}
                    onChange={() => onToggleOne(user.id)}
                    aria-label={`Select ${title}`}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-500 to-blue-600 text-white">
                      <UserIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <Link href={`/pages/user/detail/${user.id}`} className="block truncate text-left font-medium transition-colors hover:text-primary">{title}</Link>
                      <p className="text-xs text-muted-foreground">
                        {user.wargaId
                          ? `Warga ID: ${user.wargaId}`
                          : `ID: ${user.id}`}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs">
                  {user.nik || <span className="text-muted-foreground">-</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1 text-xs">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                      {user.email || <span className="text-muted-foreground">-</span>}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                      {user.noHp || <span className="text-muted-foreground">-</span>}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {formatDateTime(user.lastLoginAt)}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/pages/user/detail/${user.id}`}
                      aria-label="View"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onEditOne(user.id)}
                      aria-label="Edit"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteOne(user.id)}
                      aria-label="Delete"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}