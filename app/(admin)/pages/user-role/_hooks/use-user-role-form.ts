"use client";

import { useCallback, useState } from "react";
import { LevelScope } from "@/app/generated/prisma/client";
import { DEFAULT_USER_ROLE_FORM } from "../_constants/user-role";
import { UserRoleFormState, UserRoleItem } from "../_types/user-role";
import { validateUserRoleForm } from "../_utils/user-role-form";

export function useUserRoleForm(initialState?: Partial<UserRoleFormState>) {
  const [values, setValues] = useState<UserRoleFormState>({
    ...DEFAULT_USER_ROLE_FORM,
    ...initialState,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const setField = useCallback(
    <K extends keyof UserRoleFormState>(field: K, value: UserRoleFormState[K]) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    },
    []
  );

  const resetFromItem = useCallback((item?: UserRoleItem | null) => {
    setError(null);
    if (!item) {
      setValues(DEFAULT_USER_ROLE_FORM);
      setErrors({});
      return;
    }

    setValues({
      userId: item.userId,
      roleId: String(item.roleId),
      rwId: item.rwId ?? "",
      rtId: item.rtId ?? "",
      berlakuMulai: item.berlakuMulai.slice(0, 10),
      berlakuSampai: item.berlakuSampai ? item.berlakuSampai.slice(0, 10) : "",
      deactivatePreviousSameRole: false,
    });
    setErrors({});
  }, []);

  const validate = useCallback(
    (selectedScope?: LevelScope) => {
      const nextErrors = validateUserRoleForm(values, selectedScope);
      setErrors(nextErrors);
      return Object.keys(nextErrors).length === 0;
    },
    [values]
  );

  return {
    values,
    errors,
    error,
    setError,
    setField,
    resetFromItem,
    validate,
  };
}