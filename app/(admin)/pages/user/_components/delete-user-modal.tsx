"use client";

import { Button } from "@/components/ui";
import { Modal } from "@/components/ui/modal";
import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import type { User } from "../_types/user";

interface DeleteUserModalProps {
  open: boolean;
  targets: User[];
  onClose: () => void;
  onSuccess: (deletedIds: string[], message: string) => void;
}

export function DeleteUserModal({
  open,
  targets,
  onClose,
  onSuccess,
}: DeleteUserModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isSingle = targets.length === 1;
  const singleUser = isSingle ? targets[0] : null;

  const handleClose = () => {
    if (submitting) return;
    setErrorMessage(null);
    onClose();
  };

  const handleConfirmDelete = async () => {
    if (targets.length === 0) return;

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const results = await Promise.all(
        targets.map(async (target) => {
          const res = await fetch(`/api/users/${encodeURIComponent(target.id)}`, {
            method: "DELETE",
          });
          const data = await res.json().catch(() => null);
          return {
            id: target.id,
            ok: res.ok && Boolean(data?.status),
            message: data?.message as string | undefined,
          };
        })
      );

      const succeededIds = results.filter((r) => r.ok).map((r) => r.id);
      const failed = results.filter((r) => !r.ok);

      if (failed.length === 0) {
        setErrorMessage(null);
        onClose();
        onSuccess(
          succeededIds,
          isSingle
            ? "User berhasil dihapus."
            : `${succeededIds.length} user berhasil dihapus.`
        );
        return;
      }

      if (succeededIds.length > 0) {
        onSuccess(
          succeededIds,
          `${succeededIds.length} dari ${targets.length} user berhasil dihapus.`
        );
      }

      setErrorMessage(
        failed[0]?.message ||
          (isSingle
            ? "Gagal menghapus data user."
            : `Gagal menghapus ${failed.length} user terpilih.`)
      );
    } catch (error) {
      console.error("Gagal menghapus user:", error);
      setErrorMessage("Terjadi kesalahan jaringan. Silakan coba lagi.");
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
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={submitting}
          >
            Batal
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirmDelete}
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
        {errorMessage && (
          <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            {errorMessage}
          </div>
        )}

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

        {singleUser && (
          <div className="rounded-md border bg-muted/40 p-3 text-sm space-y-1">
            {singleUser.email && (
              <div>
                <span className="text-muted-foreground">Email: </span>
                <span className="font-medium">{singleUser.email}</span>
              </div>
            )}
            {singleUser.nik && (
              <div>
                <span className="text-muted-foreground">NIK: </span>
                <span className="font-medium">{singleUser.nik}</span>
              </div>
            )}
            {singleUser.noHp && (
              <div>
                <span className="text-muted-foreground">No. HP: </span>
                <span className="font-medium">{singleUser.noHp}</span>
              </div>
            )}
            <div className="text-xs text-muted-foreground pt-1">
              ID: {singleUser.id}
            </div>
          </div>
        )}

        {!isSingle && targets.length > 0 && (
          <div className="max-h-40 overflow-y-auto rounded-md border bg-muted/40 p-3 text-sm space-y-1.5">
            {targets.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between gap-2 border-b last:border-b-0 pb-1.5 last:pb-0"
              >
                <span className="truncate font-medium">
                  {user.email || user.nik || user.noHp || user.id}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {user.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}