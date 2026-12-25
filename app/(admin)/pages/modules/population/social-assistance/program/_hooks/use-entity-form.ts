"use client";

import { useCallback, useState, type FormEvent } from "react";
import type { ApiResult } from "../_services/social-assistance-api";

type Options<V, P, D> = {
  initial: V;
  validate: (values: V) => string | null;
  toPayload: (values: V) => P;
  failMessage: string;
  submit: (payload: P) => Promise<ApiResult<D>>;
  onSuccess: (data: D | undefined, payload: P) => void;
  resetOnSuccess?: boolean;
};

/** State + submit flow yang dipakai bersama oleh modal create & edit (program maupun penerima). */
export function useEntityForm<V, P, D>({
  initial,
  validate,
  toPayload,
  failMessage,
  submit,
  onSuccess,
  resetOnSuccess = false,
}: Options<V, P, D>) {
  const [values, setValues] = useState<V>(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(
    (next: V = initial) => {
      setValues(next);
      setError(null);
    },
    [initial],
  );

  const setField = <K extends keyof V>(key: K, value: V[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const invalid = validate(values);
    if (invalid) {
      setError(invalid);
      return;
    }

    const payload = toPayload(values);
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

export type EntityFormState<V> = {
  values: V;
  setField: <K extends keyof V>(key: K, value: V[K]) => void;
  submitting: boolean;
  error: string | null;
  setError: (message: string | null) => void;
  reset: (next?: V) => void;
  handleSubmit: (e: FormEvent) => void;
};
