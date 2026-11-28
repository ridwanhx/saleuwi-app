"use client";

import { useEffect } from "react";
import { useKkForm } from "../../_hooks/use-kk-form";
import { kkApi } from "../../_services/kk-api";
import type { KartuKeluarga } from "../../_types/civil-registry";
import { toFormValues } from "../../_utils/kk-form";
import { KkFormModal } from "./kk-form-modal";

type EditKkModalProps = {
  open: boolean;
  kk: KartuKeluarga | null;
  onClose: () => void;
  onSuccess: () => void;
};

export function EditKkModal({
  open,
  kk,
  onClose,
  onSuccess,
}: EditKkModalProps) {
  const form = useKkForm({
    failMessage: "Gagal memperbarui data kartu keluarga.",
    requireNoKk: false,
    submit: (payload) =>
      kk ? kkApi.update(kk.id, payload) : Promise.resolve({ ok: false }),
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  const { reset } = form;
  useEffect(() => {
    if (open && kk) reset(toFormValues(kk));
  }, [open, kk, reset]);

  return (
    <KkFormModal
      open={open}
      onClose={onClose}
      idPrefix="edit-kk"
      title="Edit Kartu Keluarga"
      description="Perbarui alamat, wilayah, atau tanggal. Kosongkan No. KK bila tidak ingin mengubah nomor."
      labels={{
        cancel: "Batal",
        submit: "Simpan Perubahan",
        submitting: "Menyimpan...",
      }}
      noKkPlaceholder={kk ? `${kk.noKk} (kosongkan bila tidak diubah)` : ""}
      form={form}
    />
  );
}
