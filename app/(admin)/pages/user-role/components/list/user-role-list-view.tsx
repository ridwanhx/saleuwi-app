"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { useSelection } from "../../_hooks/use-selection";
import { useUserRoleFilters } from "../../_hooks/use-user-role-filters";
import { useUserRoleOptions } from "../../_hooks/use-user-role-options";
import { useUserRoles } from "../../_hooks/use-user-roles";
import type { UserRoleItem } from "../../_types/user-role";
import { AssignUserRoleModal } from "../modals/assign-user-role-modal";
import { EditUserRoleModal } from "../modals/edit-user-role-modal";
import { RevokeUserRoleModal } from "../modals/revoke-user-role-modal";
import { UserRoleBatchBar } from "./user-role-batch-bar";
import { UserRoleFeedbackBanner } from "./user-role-feedback-banner";
import { UserRoleFiltersBar } from "./user-role-filters-bar";
import { UserRoleListHeader } from "./user-role-list-header";
import { UserRolePagination } from "./user-role-pagination";
import { UserRoleStatsGrid } from "./user-role-stats-grid";
import { UserRoleTable } from "./user-role-table";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Komposisi halaman daftar penugasan role: state & logika ada di _hooks, tampilan di komponen anak. */
export function UserRoleListView({
  userId,
  canManage = false,
}: {
  userId: string;
  canManage?: boolean;
}) {
  const [userIdInput, setUserIdInput] = useState(userId);

  // Hanya UUID utuh yang di-fetch; ketikan setengah jalan tidak memicu error 400 per karakter.
  const trimmedUserId = userIdInput.trim();
  const activeUserId = UUID_REGEX.test(trimmedUserId) ? trimmedUserId : "";

  const options = useUserRoleOptions();
  const data = useUserRoles(activeUserId);
  const filters = useUserRoleFilters(data.items);
  const selection = useSelection();

  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<UserRoleItem | null>(null);
  const [revokeTargets, setRevokeTargets] = useState<UserRoleItem[]>([]);

  // Seleksi hanya dihitung untuk baris yang masih lolos filter, agar tidak ada baris tersembunyi yang ikut dicabut.
  const selectedItems = filters.filteredItems.filter((item) => selection.selected.has(item.id));
  const revocableItems = selectedItems.filter((item) => item.isAktif);

const handleRefresh = async () => {
  await Promise.all([options.reload(), data.reload()]);
  selection.clear();
};

  const handleSelectAll = (checked: boolean) => {
    if (checked) selection.set(filters.items.map((item) => item.id));
    else selection.clear();
  };

  // Berurutan: hook memakai satu state submitting/feedback bersama.
  // Gagal di tengah => error dilempar ke modal; yang sudah dicabut tidak ikut dikirim ulang.
  const handleRevokeConfirm = async (ids: string[], berlakuSampai?: string) => {
    for (const id of ids) {
      await data.revokeRole(id, berlakuSampai);
      selection.remove([id]);
      setRevokeTargets((prev) => prev.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <UserRoleListHeader
        loading={data.loading || options.loading}
        canManage={canManage}
        onRefresh={handleRefresh}
        onAssign={canManage ? () => setIsAssignOpen(true) : undefined}
      />

      <UserRoleStatsGrid items={data.items} />

      <Card>
        <CardContent className="p-5">
          <UserRoleFiltersBar
            userId={userIdInput}
            users={options.users}
            onUserIdChange={setUserIdInput}
            search={filters.search}
            statusFilter={filters.statusFilter}
            scopeFilter={filters.scopeFilter}
            hasActiveFilter={filters.hasActiveFilter}
            onSearchChange={filters.setSearch}
            onStatusChange={filters.setStatusFilter}
            onScopeChange={filters.setScopeFilter}
            onResetFilters={filters.reset}
          />
          <UserRoleFeedbackBanner
            feedback={data.feedback}
            error={data.error}
            onDismiss={data.clearMessages}
          />
        </CardContent>

        <CardContent className="p-0">
          {canManage && (
            <UserRoleBatchBar
              selectedCount={selectedItems.length}
              onBatchRevoke={
                revocableItems.length > 0 ? () => setRevokeTargets(revocableItems) : undefined
              }
            />
          )}
          <UserRoleTable
            items={filters.items}
            loading={data.loading}
            userSelected={Boolean(activeUserId)}
            hasActiveFilter={filters.hasActiveFilter}
            selectedIds={selection.selected}
            canManage={canManage}
            onSelectAll={handleSelectAll}
            onToggleOne={selection.toggle}
            onEditOne={canManage ? setEditingItem : undefined}
            onRevokeOne={canManage ? (item) => setRevokeTargets([item]) : undefined}
            onResetFilters={filters.reset}
          />
        </CardContent>

        {!data.loading && (
          <UserRolePagination
            page={filters.page}
            pageSize={filters.pageSize}
            totalItems={filters.totalItems}
            totalPages={filters.totalPages}
            onPageChange={filters.setPage}
          />
        )}
      </Card>

      {canManage && (
        <>
          <AssignUserRoleModal
            open={isAssignOpen}
            defaultUserId={activeUserId}
            submitting={data.submitting}
            {...options}
            onSubmit={data.assignRole}
            onClose={() => setIsAssignOpen(false)}
          />
          <EditUserRoleModal
            open={Boolean(editingItem)}
            item={editingItem}
            submitting={data.submitting}
            {...options}
            onSubmit={data.editRole}
            onClose={() => setEditingItem(null)}
          />
          <RevokeUserRoleModal
            open={revokeTargets.length > 0}
            targets={revokeTargets}
            onConfirm={handleRevokeConfirm}
            onClose={() => setRevokeTargets([])}
          />
        </>
      )}
    </div>
  );
}