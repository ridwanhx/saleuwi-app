"use client";

import { useCallback, useState, type FormEvent } from "react";
import type { ApiResult } from "../_services/dues-type-api";
import type {
  DuesType,
  DuesTypeFormValues,
  FormMode,
  TariffFormValues,
} from "../_types/dues-type";
import { EMPTY_DUES_TYPE_FORM, validateDuesTypeForm } from "../_utils/dues-type-form";

type Options = {
  mode: FormMode;
  failMessage: string;
  submit: (values: DuesTypeFormValues) => Promise<ApiResult<Partial<DuesType>>>;
  onSuccess: (data: Partial<DuesType> | undefined, values: DuesTypeFormValues) => void;
};

/** State + submit flow yang dipakai bersama oleh modal create & edit jenis iuran. */
export function useDuesTypeForm({ mode, failMessage, submit, onSuccess }: Options) {
  const [values, setValues] = useState<DuesTypeFormValues>(EMPTY_DUES_TYPE_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback((next: DuesTypeFormValues = EMPTY_DUES_TYPE_FORM) => {
    setValues(next);
    setError(null);
  }, []);

  const setField = <K extends keyof Omit<DuesTypeFormValues, "tarif">>(
    key: K,
    value: DuesTypeFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }));

  const setTarifField = <K extends keyof TariffFormValues>(key: K, value: TariffFormValues[K]) =>
    setValues((prev) => ({ ...prev, tarif: { ...prev.tarif, [key]: value } }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const invalid = validateDuesTypeForm(values, mode);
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
      onSuccess(result.data, values);
    } catch (err) {
      console.error(failMessage, err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return { values, setField, setTarifField, submitting, error, setError, reset, handleSubmit };
}

export type DuesTypeFormState = ReturnType<typeof useDuesTypeForm>;
