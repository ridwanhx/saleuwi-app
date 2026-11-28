"use client";

import { useKkForm } from "../../_hooks/use-kk-form";
import { kkApi } from "../../_services/kk-api";
import { KkFormModal } from "./kk-form-modal";

type CreateKkModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export function CreateKkModal({ open, onClose, onSuccess }: CreateKkModalProps) {
  const form = useKkForm({
    failMessage: "Gagal membuat kartu keluarga",
    requireNoKk: true,
    submit: kkApi.create,
    resetOnSuccess: true,
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  return (
    <KkFormModal
      open={open}
      onClose={onClose}
      idPrefix="create-kk"
      title="Create New Kartu Keluarga"
      description="Isi data Kartu Keluarga. Kepala keluarga dan anggota ditambahkan melalui data warga."
      labels={{ cancel: "Cancel", submit: "Save", submitting: "Saving..." }}
      noKkPlaceholder="16 digit No. KK"
      form={form}
    />
  );
}
