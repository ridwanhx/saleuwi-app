"use client";

import { useState } from "react";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { USER_ROLE_PAGE_SIZE } from "../../_constants/user-role";
import { useSelection } from "../../_hooks/use-selection";
import { useUserRoleFilters } from "../../_hooks/use-user-role-filters";
import { useUserRoleOptions } from "../../_hooks/use-user-role-options";
import { useUserRoles } from "../../_hooks/use-user-roles";
import { UserRoleItem } from "../../_types/user-role";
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

interface UserRoleListViewProps {
  userId: string;
}

export function UserRoleListView({ userId }: UserRoleListViewProps) {
  const [userIdInput, setUserIdInput] = useState(userId);
  const [page, setPage] = useState(1);
  const [assignOpen, setAssignOpen] = useState(false);
  const [editItem, setEditItem] = useState<UserRoleItem | null>(null);
  const [revokeItem, setRevokeItem] = useState<UserRoleItem | null>(null);

  // Hanya UUID utuh yang di-fetch; ketikan setengah jalan tidak memicu error 400 per karakter.
  const trimmedUserId = userIdInput.trim();
  const activeUserId = UUID_REGEX.test(trimmedUserId) ? trimmedUserId : "";

  const {
    items,
    loading,
    submitting,
    error,
    feedback,
    clearMessages,
    assignRole,
    editRole,
    revokeRole,
  } = useUserRoles(activeUserId);
  const filters = useUserRoleFilters(items);
  const selection = useSelection();
  const options = useUserRoleOptions();

  const { filteredItems } = filters;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredItems.length / USER_ROLE_PAGE_SIZE)
  );
  const currentPage = Math.min(page, totalPages);
  const pageItems = filteredItems.slice(
    (currentPage - 1) * USER_ROLE_PAGE_SIZE,
    currentPage * USER_ROLE_PAGE_SIZE
  );

  // Seleksi hanya dihitung untuk baris yang masih lolos filter, agar tidak ada
  // baris tersembunyi yang ikut dicabut.
  const selectedItems = filteredItems.filter((item) =>
    selection.isSelected(item.id)
  );
  const revocableItems = selectedItems.filter((item) => item.isAktif);

  const handleBatchRevoke = async () => {
    if (!window.confirm(`Cabut ${revocableItems.length} penugasan role terpilih?`)) {
      return;
    }
    try {
      // Berurutan: hook memakai satu state submitting/feedback bersama.
      for (const { id } of revocableItems) {
        await revokeRole(id);
      }
    } catch {
      // Pesan error sudah ditampilkan oleh hook.
    } finally {
      selection.clear();
    }
  };

  return (
    <section className="space-y-4">
      <Breadcrumb />

      <UserRoleListHeader
        userId={userIdInput}
        onUserIdChange={setUserIdInput}
        onOpenAssignModal={() => setAssignOpen(true)}
      />

      <UserRoleFeedbackBanner
        feedback={feedback}
        error={error}
        onDismiss={clearMessages}
      />

      <UserRoleStatsGrid items={items} />

      <UserRoleFiltersBar
        search={filters.search}
        onSearchChange={filters.setSearch}
        statusFilter={filters.statusFilter}
        onStatusFilterChange={filters.setStatusFilter}
        scopeFilter={filters.scopeFilter}
        onScopeFilterChange={filters.setScopeFilter}
      />

      <UserRoleBatchBar
        selectedCount={selectedItems.length}
        submitting={submitting}
        onClearSelection={selection.clear}
        onBatchRevoke={revocableItems.length > 0 ? handleBatchRevoke : undefined}
      />

      <UserRoleTable
        items={pageItems}
        loading={loading}
        submitting={submitting}
        selectedIds={selection.selectedIds}
        onToggleSelect={selection.toggle}
        onToggleSelectAll={selection.toggleAll}
        onEdit={setEditItem}
        onRevoke={(id) =>
          setRevokeItem(items.find((item) => item.id === id) ?? null)
        }
      />

      <UserRolePagination
        page={currentPage}
        pageSize={USER_ROLE_PAGE_SIZE}
        totalItems={filteredItems.length}
        onPageChange={setPage}
      />

      <AssignUserRoleModal
        open={assignOpen}
        defaultUserId={activeUserId}
        submitting={submitting}
        {...options}
        onSubmit={assignRole}
        onClose={() => setAssignOpen(false)}
      />

      <EditUserRoleModal
        open={editItem !== null}
        item={editItem}
        submitting={submitting}
        {...options}
        onSubmit={editRole}
        onClose={() => setEditItem(null)}
      />

      <RevokeUserRoleModal
        open={revokeItem !== null}
        item={revokeItem}
        submitting={submitting}
        onConfirm={revokeRole}
        onClose={() => setRevokeItem(null)}
      />
    </section>
  );
}