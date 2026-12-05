"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { useSelection } from "../../_hooks/use-selection";
import { useUserFilters } from "../../_hooks/use-user-filters";
import { useUsers } from "../../_hooks/use-users";
import type { User } from "../../_types/user";
import { CreateUserModal } from "../modals/create-user-modal";
import { DeleteUserModal } from "../modals/delete-user-modal";
import { EditUserModal } from "../modals/edit-user-modal";
import { UserBatchBar } from "./user-batch-bar";
import { UserFeedbackBanner } from "./user-feedback-banner";
import { UserFiltersBar } from "./user-filters-bar";
import { UserListHeader } from "./user-list-header";
import { UserPagination } from "./user-pagination";
import { UserStatsGrid } from "./user-stats-grid";
import { UserTable } from "./user-table";

/** Komposisi halaman daftar user: state & logika ada di _hooks, tampilan di komponen anak. */
export function UserListView({ canManage = false }: { canManage?: boolean }) {
  const data = useUsers();
  const filters = useUserFilters(data.users);
  const selection = useSelection();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deleteTargets, setDeleteTargets] = useState<User[]>([]);

  const handleRefresh = async () => {
    if (await data.refresh(true)) selection.clear();
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) selection.set(filters.items.map((u) => u.id));
    else selection.clear();
  };

  const handleBatchDelete = () => {
    const targets = data.users.filter((u) => selection.selected.has(u.id));
    if (targets.length > 0) setDeleteTargets(targets);
  };

  const handleDeleteSuccess = (ids: string[], message: string) => {
    data.removeUsers(ids, message);
    selection.remove(ids);
    // Hapus parsial: target yang sudah terhapus jangan ikut dikirim ulang saat retry.
    setDeleteTargets((prev) => prev.filter((u) => !ids.includes(u.id)));
  };

  return (
    <div className="space-y-6">
      <UserListHeader
        loading={data.loading}
        canCreate={canManage}
        onRefresh={handleRefresh}
        onCreate={() => setIsCreateOpen(true)}
      />

      <UserStatsGrid users={data.users} />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <UserFiltersBar
            query={filters.query}
            statusFilter={filters.statusFilter}
            hasActiveFilter={filters.hasActiveFilter}
            onQueryChange={filters.setQuery}
            onStatusChange={filters.setStatusFilter}
            onResetFilters={filters.reset}
          />

          <UserFeedbackBanner banner={data.banner} onDismiss={data.dismissBanner} />
        </CardContent>

        <CardContent className="p-0">
          {canManage && (
            <UserBatchBar
              selectedCount={selection.selected.size}
              onBatchDelete={handleBatchDelete}
            />
          )}
          <UserTable
            users={filters.items}
            loading={data.loading}
            hasActiveFilter={filters.hasActiveFilter}
            selectedIds={selection.selected}
            updatingStatusId={data.updatingStatusId}
            canManage={canManage}
            onSelectAll={handleSelectAll}
            onToggleOne={selection.toggle}
            onStatusChange={data.changeStatus}
            onEditOne={setEditingUser}
            onDeleteOne={(user) => setDeleteTargets([user])}
            onResetFilters={filters.reset}
          />
        </CardContent>

        {!data.loading && (
          <UserPagination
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
          <CreateUserModal
            open={isCreateOpen}
            onClose={() => setIsCreateOpen(false)}
            onSuccess={handleRefresh}
          />
          <EditUserModal
            open={Boolean(editingUser)}
            user={editingUser}
            onClose={() => setEditingUser(null)}
            onSuccess={data.mergeUser}
          />
          <DeleteUserModal
            open={deleteTargets.length > 0}
            targets={deleteTargets}
            onClose={() => setDeleteTargets([])}
            onSuccess={handleDeleteSuccess}
          />
        </>
      )}
    </div>
  );
}