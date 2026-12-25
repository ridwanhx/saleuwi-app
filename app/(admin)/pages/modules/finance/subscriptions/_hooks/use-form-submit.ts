"use client";

import { useState } from "react";
import type { ApiResult } from "../_services/subscriptions-api";

/** State submit + error yang dipakai bersama oleh semua modal form. */
export function useFormSubmit() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** @returns hasil API bila sukses, `null` bila gagal (pesan error sudah di-set). */
  const run = async <T,>(
    submit: () => Promise<ApiResult<T>>,
    failMessage: string,
  ): Promise<ApiResult<T> | null> => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await submit();
      if (!result.ok) {
        setError(result.message || failMessage);
        return null;
      }
      return result;
    } catch (err) {
      console.error(failMessage, err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  return { submitting, error, setError, run };
}
