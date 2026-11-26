"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { FormError } from "../../../user/_components/shared/form-error";
import { useState, type FormEvent, type ReactNode } from "react";
import type { ApiResult } from "../../../user/_services/user-api";

type Props = {
  open: boolean;
  title: string;
  description: string;
  formId: string;
  /** Kembalikan hasil API; modal menutup diri bila ok. */
  submit: () => Promise<ApiResult<unknown>>;
  onClose: () => void;
  onSuccess: (message?: string) => void;
  children: ReactNode;
};

/** Cangkang modal form: state submit/error + footer, dipakai modal RW & RT. */
export function RegionFormModal({
  open,
  title,
  description,
  formId,
  submit,
  onClose,
  onSuccess,
  children,
}: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (submitting) return;
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await submit();
      if (!result.ok) {
        setError(result.message || "Gagal menyimpan data.");
        return;
      }
      onSuccess(result.message);
      onClose();
    } catch (err) {
      console.error("Gagal menyimpan wilayah:", err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      description={description}
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" form={formId} disabled={submitting}>
            {submitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </>
      }
    >
      <form id={formId} className="space-y-4" onSubmit={handleSubmit}>
        <FormError message={error} />
        {children}
      </form>
    </Modal>
  );
}
