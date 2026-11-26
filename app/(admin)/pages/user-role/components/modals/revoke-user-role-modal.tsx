"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import type { UserRoleItem } from "../../_types/user-role";
import { FormError } from "../shared/form-error";
import { RevokeUserRolePreview } from "./revoke-user-role-preview";

type RevokeUserRoleModalProps = {
  open: boolean;
  targets: UserRoleItem[];
  /** Melempar error bila gagal; modal tetap terbuka dan menampilkan pesannya. */
  onConfirm: (ids: string[], berlakuSampai?: string) => Promise<unknown>;
  onClose: () => void;
};

const today = () => new Date().toISOString().slice(0, 10);

export function RevokeUserRoleModal({ open, targets, onConfirm, onClose }: RevokeUserRoleModalProps) {
  const [berlakuSampai, setBerlakuSampai] = useState(today);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSingle = targets.length === 1;

  const finish = () => {
    setError(null);
    setBerlakuSampai(today());
    onClose();
  };

  const handleClose = () => {
    if (!submitting) finish();
  };

  const handleConfirm = async () => {
    if (targets.length === 0) return;

    const end = new Date(berlakuSampai);
    if (berlakuSampai && targets.some((t) => end < new Date(t.berlakuMulai))) {
      setError("Tanggal pencabutan tidak boleh sebelum tanggal berlaku mulai.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onConfirm(
        targets.map((t) => t.id),
        berlakuSampai || undefined
      );
      finish();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mencabut penugasan role.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isSingle ? "Konfirmasi Cabut Role" : `Konfirmasi Cabut ${targets.length} Role`}
      description="Penugasan akan dinonaktifkan dan riwayatnya tetap tersimpan."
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
            {submitting ? "Mencabut..." : isSingle ? "Ya, Cabut Role" : `Ya, Cabut (${targets.length})`}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <FormError message={error} />

        <div className="flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <p className="font-medium text-destructive">
            {isSingle
              ? "Apakah Anda yakin ingin mencabut penugasan role ini?"
              : `Apakah Anda yakin ingin mencabut ${targets.length} penugasan role terpilih?`}
          </p>
        </div>

        <RevokeUserRolePreview targets={targets} />

        <div className="space-y-1.5">
          <label htmlFor="revoke-user-role-sampai" className="text-sm font-medium">
            Tanggal Berakhir / Dicabut
          </label>
          <Input
            id="revoke-user-role-sampai"
            type="date"
            value={berlakuSampai}
            disabled={submitting}
            onChange={(e) => {
              setBerlakuSampai(e.target.value);
              setError(null);
            }}
          />
        </div>
      </div>
    </Modal>
  );
}
