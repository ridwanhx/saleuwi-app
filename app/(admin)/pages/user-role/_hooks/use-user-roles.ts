"use client";

import { useCallback, useEffect, useState } from "react";
import {
  assignUserRoleApi,
  fetchUserRolesApi,
  revokeUserRoleApi,
  updateUserRoleApi,
} from "../_services/user-role-api";
import {
  AssignUserRolePayload,
  UpdateUserRolePayload,
  UserRoleItem,
} from "../_types/user-role";

export function useUserRoles(userId: string) {
  const [items, setItems] = useState<UserRoleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!userId.trim()) {
      setItems([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await fetchUserRolesApi({ userId: userId.trim() });
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat role user");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const assignRole = useCallback(async (payload: AssignUserRolePayload) => {
    setSubmitting(true);
    setError(null);
    setFeedback(null);
    try {
      const created = await assignUserRoleApi(payload);
      setItems((prev) => [created, ...prev]);
      setFeedback("Role berhasil ditetapkan ke user");
      return created;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal menetapkan role";
      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const editRole = useCallback(async (id: string, payload: UpdateUserRolePayload) => {
    setSubmitting(true);
    setError(null);
    setFeedback(null);
    try {
      const updated = await updateUserRoleApi(id, payload);
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
      setFeedback("Penugasan role berhasil diperbarui");
      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal memperbarui role";
      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const revokeRole = useCallback(async (id: string, berlakuSampai?: string) => {
    setSubmitting(true);
    setError(null);
    setFeedback(null);
    try {
      const revoked = await revokeUserRoleApi(id, berlakuSampai);
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, isAktif: false, berlakuSampai: revoked.berlakuSampai }
            : item
        )
      );
      setFeedback("Role berhasil dicabut");
      return revoked;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal mencabut role";
      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  return {
    items,
    loading,
    submitting,
    error,
    feedback,
    clearMessages: () => {
      setError(null);
      setFeedback(null);
    },
    reload,
    assignRole,
    editRole,
    revokeRole,
  };
}