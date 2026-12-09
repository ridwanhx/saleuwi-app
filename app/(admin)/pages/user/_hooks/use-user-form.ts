"use client";

import { useCallback, useState, type FormEvent } from "react";
import type { ApiResult } from "../_services/user-api";
import type { User, UserFormValues, UserPayload } from "../_types/user";
import {
  EMPTY_USER_FORM,
  hasIdentity,
  IDENTITY_REQUIRED_MESSAGE,
  toUserPayload,
} from "../_utils/user-form";

type Options = {
  failMessage: string;
  submit: (payload: UserPayload) => Promise<ApiResult<User>>;
  onSuccess: (data: User | undefined, payload: UserPayload) => void;
  resetOnSuccess?: boolean;
};

/** State + submit flow yang dipakai bersama oleh modal create & edit user. */
export function useUserForm({ failMessage, submit, onSuccess, resetOnSuccess = false }: Options) {
  const [values, setValues] = useState<UserFormValues>(EMPTY_USER_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback((next: UserFormValues = EMPTY_USER_FORM) => {
    setValues(next);
    setError(null);
  }, []);

  const setField = <K extends keyof UserFormValues>(key: K, value: UserFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedPassword = values.password.trim();
    if (trimmedPassword && trimmedPassword.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }

    const payload = toUserPayload(values);
    if (!hasIdentity(payload)) {
      setError(IDENTITY_REQUIRED_MESSAGE);
      return;
    }

    setSubmitting(true);
    try {
      const result = await submit(payload);
      if (!result.ok) {
        setError(result.message || failMessage);
        return;
      }
      if (resetOnSuccess) reset();
      onSuccess(result.data, payload);
    } catch (err) {
      console.error(failMessage, err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return { values, setField, submitting, error, setError, reset, handleSubmit };
}

export type UserFormState = ReturnType<typeof useUserForm>;
