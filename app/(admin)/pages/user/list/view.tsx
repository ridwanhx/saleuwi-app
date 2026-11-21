"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { GradientCard } from "@/components/ui/gradient-card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn, formatCurrency } from "@/lib/utils";
import {
  AlertTriangle,
  BadgeDollarSign,
  Boxes,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Package,
  Pencil,
  Plus,
  RefreshCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CreateUserModal } from "../_components/create-user-modal";

type User = {
  id: number;
  email: string;
  name: string | null;
};

// Opsi statis untuk filter (nanti bisa disesuaikan dengan role/status user)
const categoryFilters = ["All categories", "Admin", "Resident", "Collector"];

const statusFilterOptions = [
  { id: "all", label: "All status" },
  { id: "active", label: "Active" },
  { id: "inactive", label: "Inactive" },
  { id: "pending", label: "Pending" },
] as const;

type StatusFilterId = (typeof statusFilterOptions)[number]["id"];

const stats = [
  {
    title: "Total products",
    value: 5,
    icon: <Boxes className="h-4 w-4" />,
    variant: "primary" as const,
  },
  {
    title: "In stock",
    value: 27,
    icon: <Package className="h-4 w-4" />,
    variant: "success" as const,
  },
  {
    title: "Low stock",
    value: 9,
    icon: <AlertTriangle className="h-4 w-4" />,
    variant: "warning" as const,
  },
  {
    title: "Inventory value",
    value: formatCurrency(7927000),
    icon: <BadgeDollarSign className="h-4 w-4" />,
    variant: "info" as const,
  },
];

export default function UserListPage() {
  // State data API
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // State Filter & Pencarian (Static UI)
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [statusFilter, setStatusFilter] = useState<StatusFilterId>("all");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [minDateOrValue, setMinDateOrValue] = useState("");
  const [maxDateOrValue, setMaxDateOrValue] = useState("");

  // State Selection, Banner & Pagination (Static UI)
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(users.length / pageSize));

  const clearFilters = () => {
    setQuery("");
    setCategory("All categories");
    setStatusFilter("all");
    setMinDateOrValue("");
    setMaxDateOrValue("");
    setAdvancedOpen(false);
    setPage(1);
  };

  useEffect(() => {
    let ignore = false;

    async function loadInitialUsers() {
      try {
        const res = await fetch("/api/users");
        const result = await res.json();

        if (!ignore && result.status) {
          setUsers(result.data);
        }
      } catch (error) {
        console.error("Gagal fetch users: ", error);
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

      if (result.status) {
        setUsers(result.data);
        setBanner({ type: "success", text: "Data berhasil diperbarui." });
      }
    } catch (error) {
      console.error("Gagal refresh users: ", error);
    } finally {
      setLoading(false);
    }
  };

  // Handler Checkbox Selection
  const onSelectAll = (checked: boolean) => {
    setSelected(checked ? new Set(users.map((u) => u.id)) : new Set());
  };

  const onToggleOne = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onBatchDelete = () => {
    // Nanti hubungkan ke API DELETE batch
    setBanner({
      type: "success",
      text: `${selected.size} data terpilih dihapus (Simulasi Static).`,
    });
    setSelected(new Set());
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-end">
        <PageHeader
          title="Advanced Tables"
          description="Tables with sorting, filtering, selection and pagination."
        />

        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Create User
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <GradientCard key={s.title} {...s} />
        ))}
      </div>

      {/* Main Table Card */}
      <Card>
        {/* Filter Toolbar */}
        <CardContent className="p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
              <div className="md:w-64">
                <Input
                  icon={<Search className="h-4 w-4" />}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search users..."
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select
                  aria-label="Filter by category"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                >
                  {categoryFilters.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>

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

                <Button
                  size="sm"
                  variant={advancedOpen ? "default" : "outline"}
                  onClick={() => setAdvancedOpen((v) => !v)}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Advanced
                </Button>
              </div>
            </div>

            {(query || category !== "All categories" || statusFilter !== "all" || advancedOpen) && (
              <Button
                size="sm"
                variant="ghost"
                onClick={clearFilters}
                className="justify-start lg:justify-center"
              >
                <RefreshCcw className="h-4 w-4" />
                Reset
              </Button>
            )}
          </div>

          {/* Panel Filter Advanced */}
          {advancedOpen && (
            <div className="mt-4 flex flex-wrap items-end gap-4 rounded-lg border border-border bg-muted/30 p-4 animate-fade-in">
              <div className="w-full sm:w-44">
                <Input
                  label="Min filter"
                  type="text"
                  value={minDateOrValue}
                  onChange={(e) => setMinDateOrValue(e.target.value)}
                  placeholder="Contoh: 0"
                />
              </div>
              <div className="w-full sm:w-44">
                <Input
                  label="Max filter"
                  type="text"
                  value={maxDateOrValue}
                  onChange={(e) => setMaxDateOrValue(e.target.value)}
                  placeholder="Contoh: 500"
                />
              </div>
              <p className="pb-2 text-xs text-muted-foreground">
                Tambahkan parameter filter lanjutan di sini (misal: rentang tanggal atau nilai).
              </p>
            </div>
          )}

          {/* Notification Banner */}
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

        {/* Table Body */}
        <CardContent className="p-0">
          {/* Batch Selection Bar */}
          {selected.size > 0 && (
            <div className="flex items-center justify-between gap-3 border-b border-border bg-primary/5 px-5 py-3 text-sm animate-fade-in">
              <span>
                <strong>{selected.size}</strong> selected
              </span>
              <Button size="sm" variant="destructive" onClick={onBatchDelete}>
                <Trash2 className="h-4 w-4" />
                Delete selected
              </Button>
            </div>
          )}

          {loading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <EmptyState
              className="m-4"
              icon={<Package className="h-8 w-8" />}
              title="No data found"
              description="Try adjusting your search or filter parameters."
              action={{ label: "Clear filters", onClick: clearFilters }}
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
                        checked={users.length > 0 && selected.size === users.length}
                        onChange={(e) => onSelectAll(e.target.checked)}
                        aria-label="Select all"
                      />
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      User / Item
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Category
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Price / Info
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Progress / Stock
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="py-3 pr-4 text-right font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => {
                    const isSelected = selected.has(user.id);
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
                            aria-label={`Select ${user.name ?? user.email}`}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 text-white">
                              <UserIcon className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/users/${user.id}`}
                                className="block truncate font-medium transition-colors hover:text-primary"
                              >
                                {user.name || "Unnamed User"}
                              </Link>
                              <p className="text-xs text-muted-foreground">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary">Default Role</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col">
                            <span className="font-medium">{formatCurrency(89000)}</span>
                            <span className="text-xs text-muted-foreground">
                              <span className="line-through">{formatCurrency(350000)}</span>{" "}
                              <span className="font-medium text-success">-75%</span>
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-warning">25</span>
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-warning"
                                style={{ width: "25%" }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="success">Active</Badge>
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
                                  text: `Simulasi hapus user ID: ${user.id}`,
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

        {/* Footer Info & Pagination (Selalu tampil saat data ada untuk kebutuhan template) */}
        {!loading && users.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-5 py-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-medium text-foreground">
                {(page - 1) * pageSize + 1}
              </span>
              –
              <span className="font-medium text-foreground">
                {Math.min(page * pageSize, users.length)}
              </span>{" "}
              of <span className="font-medium text-foreground">{users.length}</span>
            </p>

            <div className="flex items-center gap-1">
              <Button
                size="icon-sm"
                variant="outline"
                disabled={page <= 1}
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
                    n === page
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
                disabled={page >= totalPages}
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