"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { FormError } from "../shared/form-error";
import { kkApi } from "../../_services/kk-api";
import type { KartuKeluarga } from "../../_types/civil-registry";
import { getKkTitle } from "../../_utils/kk-formatters";

type DeactivateKkModalProps = {
  open: boolean;
  targets: KartuKeluarga[];
  onClose: () => void;
  onSuccess: (deactivatedIds: string[], message: string) => void;
};

export function DeactivateKkModal({
  open,
  targets,
  onClose,
  onSuccess,
}: DeactivateKkModalProps) {
  const [alasan, setAlasan] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSingle = targets.length === 1;

  const handleClose = () => {
    if (submitting) return;
    setError(null);
    setAlasan("");
    onClose();
  };

  const handleConfirm = async () => {
    if (targets.length === 0) return;

    const reason = alasan.trim();
    if (!reason) {
      setError("Alasan penonaktifan wajib diisi.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const results = await Promise.all(
        targets.map(async (t) => ({
          id: t.id,
          ...(await kkApi.deactivate(t.id, reason)),
        })),
      );
      const succeededIds = results.filter((r) => r.ok).map((r) => r.id);
      const failed = results.filter((r) => !r.ok);

      if (failed.length === 0) {
        setAlasan("");
        onClose();
        onSuccess(
          succeededIds,
          isSingle
            ? "Kartu keluarga berhasil dinonaktifkan."
            : `${succeededIds.length} kartu keluarga berhasil dinonaktifkan.`,
        );
        return;
      }

      if (succeededIds.length > 0) {
        onSuccess(
          succeededIds,
          `${succeededIds.length} dari ${targets.length} kartu keluarga berhasil dinonaktifkan.`,
        );
      }
      setError(
        failed[0].message ||
          (isSingle
            ? "Gagal menonaktifkan kartu keluarga."
            : `Gagal menonaktifkan ${failed.length} kartu keluarga terpilih.`),
      );
    } catch (err) {
      console.error("Gagal menonaktifkan kartu keluarga:", err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        isSingle
          ? "Konfirmasi Nonaktifkan KK"
          : `Konfirmasi Nonaktifkan ${targets.length} KK`
      }
      description="Kartu keluarga tidak dihapus permanen, hanya dinonaktifkan dan dapat diaktifkan kembali."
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
            onClick={handleConfirm}
            disabled={submitting || targets.length === 0}
          >
            {submitting
              ? "Memproses..."
              : isSingle
                ? "Ya, Nonaktifkan KK"
                : `Ya, Nonaktifkan (${targets.length})`}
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
                ? "Apakah Anda yakin ingin menonaktifkan KK ini?"
                : `Apakah Anda yakin ingin menonaktifkan ${targets.length} KK terpilih?`}
            </p>
            <p className="text-muted-foreground">
              KK hanya dapat dinonaktifkan bila tidak ada anggota aktif
              (Tetap/Kontrak). Ubah status anggota menjadi Pindah/Meninggal
              terlebih dahulu.
            </p>
          </div>
        </div>

        <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-md border bg-muted/40 p-3 text-sm">
          {targets.map((kk) => (
            <div
              key={kk.id}
              className="flex items-center justify-between gap-2 border-b pb-1.5 last:border-b-0 last:pb-0"
            >
              <span className="min-w-0 truncate">
                <span className="font-medium">{getKkTitle(kk)}</span>
                <span className="ml-2 font-mono text-xs text-muted-foreground">
                  {kk.noKk}
                </span>
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {kk.jumlahJiwa} anggota aktif
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="deactivate-kk-alasan" className="text-sm font-medium">
            Alasan penonaktifan
          </label>
          <textarea
            id="deactivate-kk-alasan"
            rows={3}
            maxLength={500}
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            disabled={submitting}
            placeholder="Contoh: Seluruh anggota keluarga pindah domisili"
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>
    </Modal>
  );
}
