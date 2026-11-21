"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { GradientCard } from "@/components/ui/gradient-card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  Mail,
  Pencil,
  Phone,
  Plus,
  RefreshCcw,
  Search,
  Trash2,
  User as UserIcon,
  Users,
  X,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CreateUserModal } from "../_components/create-user-modal";

type UserStatus = "AKTIF" | "NONAKTIF" | "TERKUNCI";

type User = {
  id: string;
  nik: string | null;
  email: string | null;
  noHp: string | null;
  wargaId: string | null;
  status: UserStatus | string;
  lastLoginAt?: string | Date | null;
  createdAt?: string | Date | null;
};

const statusFilterOptions = [
  { id: "ALL", label: "Semua status" },
  { id: "AKTIF", label: "Aktif" },
  { id: "NONAKTIF", label: "Nonaktif" },
  { id: "TERKUNCI", label: "Terkunci" },
] as const;

type StatusFilterId = (typeof statusFilterOptions)[number]["id"];

function getUserTitle(user: User): string {
  return user.email || user.nik || user.noHp || `User (${user.id.slice(0, 8)}...)`;
}

function getStatusBadge(status?: string | null) {
  switch ((status || "AKTIF").toUpperCase()) {
    case "AKTIF":
      return { label: "Aktif", variant: "success" as const };
    case "NONAKTIF":
      return { label: "Nonaktif", variant: "secondary" as const };
    case "TERKUNCI":
      return { label: "Terkunci", variant: "destructive" as const };
    default:
      return { label: status || "-", variant: "secondary" as const };
  }
}

function formatDateTime(value?: string | Date | null): string {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function UserListPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterId>("ALL");

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("ALL");
    setPage(1);
  };

  useEffect(() => {
    let ignore = false;

    async function loadInitialUsers() {
      try {
        const res = await fetch("/api/users");
        const result = await res.json();

        if (!ignore && result.status && Array.isArray(result.data)) {
          setUsers(result.data);
        } else if (!ignore && !result.status) {
          setBanner({
            type: "error",
            text: result.message || "Gagal memuat data user.",
          });
        }
      } catch (error) {
        console.error("Gagal fetch users:", error);
        if (!ignore) {
          setBanner({
            type: "error",
            text: "Terjadi kesalahan jaringan saat memuat data user.",
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadInitialUsers();

    return () => {
      ignore = true;
    };
  }, []);

  const handleRefreshUsers = async () => {
    setLoading(true);

    try {
      const res = await fetch("/api/users");
      const result = await res.json();

      if (result.status && Array.isArray(result.data)) {
        setUsers(result.data);
        setSelected(new Set());
        setBanner({ type: "success", text: "Data user berhasil diperbarui." });
      } else {
        setBanner({
          type: "error",
          text: result.message || "Gagal memperbarui data user.",
        });
      }
    } catch (error) {
      console.error("Gagal refresh users:", error);
      setBanner({ type: "error", text: "Terjadi kesalahan saat memuat ulang data." });
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();

    return users.filter((user) => {
      const normalizedStatus = (user.status || "AKTIF").toUpperCase();
      if (statusFilter !== "ALL" && normalizedStatus !== statusFilter) {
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

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, safePage, pageSize]);

  const stats = useMemo(() => {
    const total = users.length;
    const aktif = users.filter((u) => (u.status || "").toUpperCase() === "AKTIF").length;
    const nonaktif = users.filter((u) => (u.status || "").toUpperCase() === "NONAKTIF").length;
    const terkunci = users.filter((u) => (u.status || "").toUpperCase() === "TERKUNCI").length;

    return [
      {
        title: "Total User",
        value: total,
        icon: <Users className="h-4 w-4" />,
        variant: "primary" as const,
      },
      {
        title: "Aktif",
        value: aktif,
        icon: <CheckCircle2 className="h-4 w-4" />,
        variant: "success" as const,
      },
      {
        title: "Nonaktif",
        value: nonaktif,
        icon: <XCircle className="h-4 w-4" />,
        variant: "info" as const,
      },
      {
        title: "Terkunci",
        value: terkunci,
        icon: <Lock className="h-4 w-4" />,
        variant: "warning" as const,
      },
    ];
  }, [users]);

  const onSelectAll = (checked: boolean) => {
    if (checked) {
      setSelected(new Set(paginatedUsers.map((u) => u.id)));
    } else {
      setSelected(new Set());
    }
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
    setBanner({
      type: "error",
      text: `${selected.size} user dipilih — endpoint DELETE belum tersedia di API.`,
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
          <Button variant="outline" onClick={handleRefreshUsers} disabled={loading}>
            <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
            Refresh
          </Button>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Create User
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <GradientCard key={s.title} {...s} />
        ))}
      </div>

      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
              <div className="md:w-72">
                <Input
                  icon={<Search className="h-4 w-4" />}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Cari NIK, email, no. HP, atau warga ID..."
                />
              </div>

              <Select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as StatusFilterId);
                  setPage(1);
                }}
              >
                {statusFilterOptions.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </div>

            {hasActiveFilter && (
              <Button
                size="sm"
                variant="ghost"
                onClick={clearFilters}
                className="justify-start lg:justify-center"
              >
                <RefreshCcw className="h-4 w-4" />
                Reset filter
              </Button>
            )}
          </div>

          {banner && (
            <div
              className={cn(
                "mt-4 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm animate-fade-in",
                banner.type === "success"
                  ? "border-success/30 bg-success/5 text-success"
                  : "border-destructive/30 bg-destructive/5 text-destructive",
              )}
            >
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4" />
                {banner.text}
              </div>
              <button
                onClick={() => setBanner(null)}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Dismiss"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </CardContent>

        <CardContent className="p-0">
          {selected.size > 0 && (
            <div className="flex items-center justify-between gap-3 border-b border-border bg-primary/5 px-5 py-3 text-sm animate-fade-in">
              <span>
                <strong>{selected.size}</strong> user dipilih
              </span>
              <Button size="sm" variant="destructive" onClick={onBatchDelete}>
                <Trash2 className="h-4 w-4" />
                Hapus terpilih
              </Button>
            </div>
          )}

          {loading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              Memuat data user...
            </div>
          ) : filteredUsers.length === 0 ? (
            <EmptyState
              className="m-4"
              icon={<UserIcon className="h-8 w-8" />}
              title="Data user tidak ditemukan"
              description="Coba ubah kata kunci pencarian atau filter status."
              action={{ label: "Reset filter", onClick: clearFilters }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-primary"
                        checked={
                          paginatedUsers.length > 0 &&
                          paginatedUsers.every((u) => selected.has(u.id))
                        }
                        onChange={(e) => onSelectAll(e.target.checked)}
                        aria-label="Select all"
                      />
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Akun / Identitas
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      NIK
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Kontak (Email / No. HP)
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Login Terakhir
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="py-3 pr-4 text-right font-medium text-muted-foreground">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((user) => {
                    const isSelected = selected.has(user.id);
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
                              <Link
                                href={`/users/${user.id}`}
                                className="block truncate font-medium transition-colors hover:text-primary"
                              >
                                {title}
                              </Link>
                              <p className="text-xs text-muted-foreground">
                                {user.wargaId ? `Warga ID: ${user.wargaId}` : `ID: ${user.id}`}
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
                              href={`/users/${user.id}`}
                              aria-label="View"
                              className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <Link
                              href={`/users/${user.id}/edit`}
                              aria-label="Edit"
                              className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                            <button
                              onClick={() =>
                                setBanner({
                                  type: "error",
                                  text: `Hapus user ID ${user.id} belum tersedia di API.`,
                                })
                              }
                              aria-label="Delete"
                              className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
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
          )}
        </CardContent>

        {!loading && filteredUsers.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-5 py-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              Menampilkan{" "}
              <span className="font-medium text-foreground">
                {(safePage - 1) * pageSize + 1}
              </span>
              –
              <span className="font-medium text-foreground">
                {Math.min(safePage * pageSize, filteredUsers.length)}
              </span>{" "}
              dari{" "}
              <span className="font-medium text-foreground">{filteredUsers.length}</span> data
            </p>

            <div className="flex items-center gap-1">
              <Button
                size="icon-sm"
                variant="outline"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-colors",
                    n === safePage
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {n}
                </button>
              ))}

              <Button
                size="icon-sm"
                variant="outline"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      <CreateUserModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleRefreshUsers}
      />
    </div>
  );
}