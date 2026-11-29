"use client";

import { useCallback, useState, type FormEvent } from "react";
import type { ApiResult } from "../_services/resident-api";
import type { FormMode, ResidentFormValues } from "../_types/resident";
import { emptyResidentForm, validateResidentForm } from "../_utils/resident-form";

type Options = {
  mode: FormMode;
  failMessage: string;
  submit: (values: ResidentFormValues) => Promise<ApiResult<unknown>>;
  onSuccess: () => void;
  resetOnSuccess?: boolean;
};

/** State + submit flow yang dipakai bersama oleh modal tambah & edit warga. */
export function useResidentForm({
  mode,
  failMessage,
  submit,
  onSuccess,
  resetOnSuccess = false,
}: Options) {
  const [values, setValues] = useState<ResidentFormValues>(emptyResidentForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback((next?: ResidentFormValues) => {
    setValues(next ?? emptyResidentForm());
    setError(null);
  }, []);

  const setField = <K extends keyof ResidentFormValues>(key: K, value: ResidentFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const invalid = validateResidentForm(values, mode);
    if (invalid) {
      setError(invalid);
      return;
    }

    setSubmitting(true);
    try {
      const result = await submit(values);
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

export type ResidentFormState = ReturnType<typeof useResidentForm>;
