"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { duesTypeApi } from "../../_services/dues-type-api";
import type { DuesType } from "../../_types/dues-type";
import { formatWilayah } from "../../_utils/dues-type-formatters";
import { FormError } from "../shared/form-error";

type DeleteDuesTypeModalProps = {
  open: boolean;
  target: DuesType | null;
  onClose: () => void;
  onSuccess: (deletedId: string, message: string) => void;
};

export function DeleteDuesTypeModal({ open, target, onClose, onSuccess }: DeleteDuesTypeModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasActiveSubscriptions = (target?.jumlahLanggananAktif ?? 0) > 0;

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
      const result = await duesTypeApi.remove(target.id);
      if (!result.ok) {
        setError(result.message || "Gagal menghapus jenis iuran.");
        return;
      }
      onClose();
      onSuccess(target.id, "Jenis iuran berhasil dihapus.");
    } catch (err) {
      console.error("Gagal menghapus jenis iuran:", err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Konfirmasi Hapus Jenis Iuran"
      description="Jenis iuran akan dinonaktifkan (soft delete) dan tidak muncul lagi di daftar."
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={submitting || !target || hasActiveSubscriptions}
          >
            {submitting ? "Menghapus..." : "Ya, Hapus Jenis Iuran"}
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
              Apakah Anda yakin ingin menghapus jenis iuran ini?
            </p>
            <p className="text-muted-foreground">
              {hasActiveSubscriptions
                ? `Masih ada ${target?.jumlahLanggananAktif} langganan aktif. Hentikan langganan tersebut terlebih dahulu.`
                : "Data tarif dan tagihan historis tetap tersimpan di sistem."}
            </p>
          </div>
        </div>

        {target && (
          <div className="space-y-1 rounded-md border bg-muted/40 p-3 text-sm">
            <div>
              <span className="text-muted-foreground">Nama: </span>
              <span className="font-medium">{target.nama}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Kode: </span>
              <span className="font-medium">{target.kode}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Wilayah: </span>
              <span className="font-medium">{formatWilayah(target.rt)}</span>
            </div>
            <div className="pt-1 text-xs text-muted-foreground">ID: {target.id}</div>
          </div>
        )}
      </div>
    </Modal>
  );
}
