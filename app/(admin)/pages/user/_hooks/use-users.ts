"use client";

import { useCallback, useEffect, useState } from "react";
import { userApi } from "../_services/user-api";
import type { FeedbackBanner, User, UserStatus } from "../_types/user";

/** State daftar user + semua mutasinya (fetch, optimistic status, hapus, merge edit). */
export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const notify = useCallback(
    (type: FeedbackBanner["type"], text: string) => setBanner({ type, text }),
    [],
  );

  const patchUser = useCallback(
    (id: string, patch: Partial<User>) =>
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u))),
    [],
  );

  /** @returns true bila data berhasil dimuat. */
  const refresh = useCallback(
    async (isRefresh = false): Promise<boolean> => {
      setLoading(true);
      try {
        const result = await userApi.list();
        if (result.ok && Array.isArray(result.data)) {
          setUsers(result.data);
          if (isRefresh) notify("success", "Data user berhasil diperbarui.");
          return true;
        }
        notify(
          "error",
          result.message ||
            (isRefresh ? "Gagal memperbarui data user." : "Gagal memuat data user."),
        );
      } catch (error) {
        console.error("Gagal memuat data users:", error);
        notify(
          "error",
          isRefresh
            ? "Terjadi kesalahan saat memuat ulang data."
            : "Terjadi kesalahan jaringan saat memuat data user.",
        );
      } finally {
        setLoading(false);
      }
      return false;
    },
    [notify],
  );

  useEffect(() => {
    refresh(false);
  }, [refresh]);

  const removeUsers = (ids: string[], message: string) => {
    const removed = new Set(ids);
    setUsers((prev) => prev.filter((u) => !removed.has(u.id)));
    notify("success", message);
  };

  const mergeUser = (updated: User) => {
    patchUser(updated.id, updated);
    notify("success", "Data user berhasil diperbarui.");
  };

  /** Optimistic update; rollback bila API gagal. */
  const changeStatus = async (id: string, next: UserStatus) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;

    const previous = target.status;
    if (String(previous).toUpperCase() === next) return;

    setUpdatingStatusId(id);
    patchUser(id, { status: next });

    try {
      const result = await userApi.update(id, { status: next });
      if (!result.ok) {
        patchUser(id, { status: previous });
        notify("error", result.message || "Gagal memperbarui status user.");
        return;
      }
      const confirmed = result.data?.status ?? next;
      patchUser(id, { status: confirmed });
      notify("success", `Status user berhasil diubah menjadi ${confirmed}.`);
    } catch (error) {
      console.error("Gagal mengubah status user:", error);
      patchUser(id, { status: previous });
      notify("error", "Terjadi kesalahan jaringan saat mengubah status user.");
    } finally {
      setUpdatingStatusId(null);
    }
  };

  return {
    users,
    loading,
    banner,
    updatingStatusId,
    dismissBanner: () => setBanner(null),
    refresh,
    removeUsers,
    mergeUser,
    changeStatus,
  };
}
