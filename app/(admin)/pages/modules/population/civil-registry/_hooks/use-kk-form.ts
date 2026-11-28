"use client";

import { useCallback, useState, type FormEvent } from "react";
import type { ApiResult } from "../_services/kk-api";
import type { KkFormValues, KkPayload } from "../_types/civil-registry";
import { emptyKkForm, toKkPayload, validateKkPayload } from "../_utils/kk-form";

type Options = {
  failMessage: string;
  /** Create: wajib isi No. KK. Edit: opsional (kosong = tidak diubah). */
  requireNoKk: boolean;
  submit: (payload: KkPayload) => Promise<ApiResult<unknown>>;
  onSuccess: () => void;
  resetOnSuccess?: boolean;
};

/** State + submit flow yang dipakai bersama oleh modal create & edit KK. */
export function useKkForm({
  failMessage,
  requireNoKk,
  submit,
  onSuccess,
  resetOnSuccess = false,
}: Options) {
  const [values, setValues] = useState<KkFormValues>(emptyKkForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback((next?: KkFormValues) => {
    setValues(next ?? emptyKkForm());
    setError(null);
  }, []);

  const setField = <K extends keyof KkFormValues>(
    key: K,
    value: KkFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload = toKkPayload(values);
    const invalid = validateKkPayload(payload, requireNoKk);
    if (invalid) {
      setError(invalid);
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
      onSuccess();
    } catch (err) {
      console.error(failMessage, err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return { values, setField, submitting, error, setError, reset, handleSubmit };
}

export type KkFormState = ReturnType<typeof useKkForm>;
