"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Plus, RefreshCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CreateUserModal } from "./_components/create-user-modal";
import type { FeedbackBanner, StatusFilterId, User } from "./_types/user";
import { normalizeUserStatus } from "./_utils/user-formatters";
import { UserBatchBar } from "./_components/user-batch-bar";
import { UserFiltersBar } from "./_components/user-filters-bar";
import { UserPagination } from "./_components/user-pagination";
import { UserStatsGrid } from "./_components/user-stats-grid";
import { UserTable } from "./_components/user-table";
import { DeleteUserModal } from "./_components/delete-user-modal";
import { EditUserModal } from "./_components/edit-user-modal";

const PAGE_SIZE = 5;

export default function UserListPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [deleteTargets, setDeleteTargets] = useState<User[]>([]);
  const isDeleteModalOpen = deleteTargets.length > 0;

  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterId>("ALL");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);
  const [page, setPage] = useState(1);

  const fetchUsers = useCallback(async (isRefresh = false) => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      const result = await res.json();

      if (result.status && Array.isArray(result.data)) {
        setUsers(result.data);
        if (isRefresh) {
          setSelected(new Set());
          setBanner({ type: "success", text: "Data user berhasil diperbarui." });
        }
      } else {
        setBanner({
          type: "error",
          text:
            result.message ||
            (isRefresh ? "Gagal memperbarui data user." : "Gagal memuat data user."),
        });
      }
    } catch (error) {
      console.error("Gagal memuat data users:", error);
      setBanner({
        type: "error",
        text: isRefresh
          ? "Terjadi kesalahan saat memuat ulang data."
          : "Terjadi kesalahan jaringan saat memuat data user.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers(false);
  }, [fetchUsers]);

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("ALL");
    setPage(1);
  };

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();

    return users.filter((user) => {
      if (statusFilter !== "ALL" && normalizeUserStatus(user.status) !== statusFilter) {
        return false;
      }

      if (!q) return true;

      return (
        (user.nik || "").toLowerCase().includes(q) ||
        (user.email || "").toLowerCase().includes(q) ||
        (user.noHp || "").toLowerCase().includes(q) ||
        (user.wargaId || "").toLowerCase().includes(q)
      );
    });
  }, [users, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredUsers.slice(start, start + PAGE_SIZE);
  }, [filteredUsers, safePage]);

  const onSelectAll = (checked: boolean) => {
    setSelected(checked ? new Set(paginatedUsers.map((u) => u.id)) : new Set());
  };

  const onToggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onBatchDelete = () => {
    const targets = users.filter((u) => selected.has(u.id));
    if (targets.length > 0) {
      setDeleteTargets(targets);
    }
  };

  const onDeleteOne = (id: string) => {
    const target = users.find((u) => u.id === id);
    if (target) {
      setDeleteTargets([target]);
    }
  };

  const handleDeleteSuccess = (deletedIds: string[], message: string) => {
    const deletedSet = new Set(deletedIds);
    setUsers((prev) => prev.filter((u) => !deletedSet.has(u.id)));
    setSelected((prev) => {
      const next = new Set(prev);
      deletedIds.forEach((id) => next.delete(id));
      return next;
    });
    setBanner({ type: "success", text: message });
  }

  const onEditOne = (id: string) => {
  const target = users.find((u) => u.id === id);
      if (target) {
        setEditingUser(target);
      }
    };

    const handleEditSuccess = (updatedUser: User) => {
      setUsers((prev) =>
        prev.map((u) => (u.id === updatedUser.id ? { ...u, ...updatedUser } : u))
      );
      setBanner({
        type: "success",
        text: "Data user berhasil diperbarui.",
      });
    };

  const hasActiveFilter = Boolean(query.trim()) || statusFilter !== "ALL";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <PageHeader
          title="Manajemen User"
          description="Kelola data akun pengguna berdasarkan NIK, email, atau nomor HP."
        />

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => fetchUsers(true)} disabled={loading}>
            <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
            Refresh
          </Button>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Create User
          </Button>
        </div>
      </div>

      <UserStatsGrid users={users} />

      <Card>
        <CardContent className="p-5">
          <UserFiltersBar
            query={query}
            statusFilter={statusFilter}
            hasActiveFilter={hasActiveFilter}
            banner={banner}
            onQueryChange={(val) => {
              setQuery(val);
              setPage(1);
            }}
            onStatusChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            onResetFilters={clearFilters}
            onDismissBanner={() => setBanner(null)}
          />
        </CardContent>

        <CardContent className="p-0">
          <UserBatchBar selectedCount={selected.size} onBatchDelete={onBatchDelete} />

          <UserTable
            users={paginatedUsers}
            loading={loading}
            hasActiveFilter={hasActiveFilter}
            selectedIds={selected}
            onSelectAll={onSelectAll}
            onToggleOne={onToggleOne}
            onEditOne={onEditOne}
            onDeleteOne={onDeleteOne}
            onResetFilters={clearFilters}
          />
        </CardContent>

        {!loading && (
          <UserPagination
            page={safePage}
            pageSize={PAGE_SIZE}
            totalItems={filteredUsers.length}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </Card>

      <CreateUserModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => fetchUsers(true)}
      />

      <EditUserModal
        open={Boolean(editingUser)}
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onSuccess={handleEditSuccess}
      />

      <DeleteUserModal
        open={isDeleteModalOpen}
        targets={deleteTargets}
        onClose={() => setDeleteTargets([])}
        onSuccess={handleDeleteSuccess}
      />
    </div>
  );
}