"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { FormError } from "../../../user/_components/shared/form-error";
import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import type { ApiResult } from "../../../user/_services/user-api";

type Props = {
  /** null = tertutup. */
  target: { label: string; remove: () => Promise<ApiResult<unknown>> } | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
};

/** Konfirmasi hapus RW/RT. Penolakan server (RW masih punya RT, RT masih punya KK, dst.) ditampilkan apa adanya. */
export function DeleteRegionModal({ target, onClose, onSuccess }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (submitting) return;
    setError(null);
    onClose();
  };

  const handleConfirm = async () => {
    if (!target) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await target.remove();
      if (!result.ok) {
        setError(result.message || "Gagal menghapus data.");
        return;
      }
      onSuccess(result.message || "Data berhasil dihapus.");
      onClose();
    } catch (err) {
      console.error("Gagal menghapus wilayah:", err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(target)}
      onClose={handleClose}
      title="Konfirmasi Hapus"
      description="Data yang dihapus tidak dapat dikembalikan."
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="button" variant="destructive" onClick={handleConfirm} disabled={submitting}>
            {submitting ? "Menghapus..." : "Ya, Hapus"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <FormError message={error} />
        <div className="flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <p className="font-medium text-destructive">Hapus {target?.label}?</p>
        </div>
      </div>
    </Modal>
  );
}
