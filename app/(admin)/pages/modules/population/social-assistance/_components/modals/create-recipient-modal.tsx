"use client";

import { useEntityForm } from "../../_hooks/use-entity-form";
import { recipientApi } from "../../_services/social-assistance-api";
import type { Program } from "../../_types/social-assistance";
import {
  EMPTY_RECIPIENT_FORM,
  toRecipientPayload,
  validateRecipientForm,
} from "../../_utils/recipient-form";
import { RecipientFormModal } from "./recipient-form-modal";

type CreateRecipientModalProps = {
  open: boolean;
  programs: Program[];
  onClose: () => void;
  onSuccess: () => void;
};

export function CreateRecipientModal({ open, programs, onClose, onSuccess }: CreateRecipientModalProps) {
  const form = useEntityForm({
    initial: EMPTY_RECIPIENT_FORM,
    validate: validateRecipientForm,
    toPayload: toRecipientPayload,
    failMessage: "Gagal mendaftarkan penerima bansos.",
    submit: recipientApi.create,
    resetOnSuccess: true,
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  return (
    <RecipientFormModal
      open={open}
      onClose={onClose}
      idPrefix="create-recipient"
      title="Tambah Penerima Bansos"
      description="Daftarkan Kartu Keluarga ke sebuah program bansos beserta periode penerimaannya."
      labels={{ cancel: "Batal", submit: "Simpan", submitting: "Menyimpan..." }}
      programs={programs}
      form={form}
    />
  );
}
