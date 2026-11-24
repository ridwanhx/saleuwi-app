"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { userApi } from "../../_services/user-api";
import type { User } from "../../_types/user";
import { FormError } from "../shared/form-error";
import { DeleteUserPreview } from "./delete-user-preview";

type DeleteUserModalProps = {
  open: boolean;
  targets: User[];
  onClose: () => void;
  onSuccess: (deletedIds: string[], message: string) => void;
};

export function DeleteUserModal({ open, targets, onClose, onSuccess }: DeleteUserModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSingle = targets.length === 1;

  const handleClose = () => {
    if (submitting) return;
    setError(null);
    onClose();
  };

  const handleConfirm = async () => {
    if (targets.length === 0) return;

    setSubmitting(true);
    setError(null);

    try {
      const results = await Promise.all(
        targets.map(async (t) => ({ id: t.id, ...(await userApi.remove(t.id)) })),
      );
      const succeededIds = results.filter((r) => r.ok).map((r) => r.id);
      const failed = results.filter((r) => !r.ok);

      if (failed.length === 0) {
        onClose();
        onSuccess(
          succeededIds,
          isSingle ? "User berhasil dihapus." : `${succeededIds.length} user berhasil dihapus.`,
        );
        return;
      }

      if (succeededIds.length > 0) {
        onSuccess(
          succeededIds,
          `${succeededIds.length} dari ${targets.length} user berhasil dihapus.`,
        );
      }
      setError(
        failed[0].message ||
          (isSingle ? "Gagal menghapus data user." : `Gagal menghapus ${failed.length} user terpilih.`),
      );
    } catch (err) {
      console.error("Gagal menghapus user:", err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isSingle ? "Konfirmasi Hapus User" : `Konfirmasi Hapus ${targets.length} User`}
      description="Akun akan dinonaktifkan (soft delete) dan role aktifnya akan dicabut."
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={submitting || targets.length === 0}
          >
            {submitting
              ? "Menghapus..."
              : isSingle
                ? "Ya, Hapus User"
                : `Ya, Hapus (${targets.length})`}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <FormError message={error} />

        <div className="flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <div className="space-y-1">
            <p className="font-medium text-destructive">
              {isSingle
                ? "Apakah Anda yakin ingin menghapus user ini?"
                : `Apakah Anda yakin ingin menghapus ${targets.length} user terpilih?`}
            </p>
            <p className="text-muted-foreground">
              Data historis tetap tersimpan di sistem, namun akun tidak lagi dapat digunakan.
            </p>
          </div>
        </div>

        <DeleteUserPreview targets={targets} />
      </div>
    </Modal>
  );
}
