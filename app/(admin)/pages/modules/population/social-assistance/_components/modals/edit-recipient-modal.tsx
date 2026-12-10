"use client";

import { useEffect } from "react";
import { useEntityForm } from "../../_hooks/use-entity-form";
import { recipientApi, type ApiResult } from "../../_services/social-assistance-api";
import type { Recipient } from "../../_types/social-assistance";
import {
  EMPTY_RECIPIENT_FORM,
  toRecipientFormValues,
  toRecipientPayload,
  validateRecipientForm,
} from "../../_utils/recipient-form";
import { getFamilyTitle } from "../../_utils/social-assistance-formatters";
import { RecipientFormModal } from "./recipient-form-modal";

type EditRecipientModalProps = {
  open: boolean;
  recipient: Recipient | null;
  onClose: () => void;
  onSuccess: () => void;
};

export function EditRecipientModal({ open, recipient, onClose, onSuccess }: EditRecipientModalProps) {
  const form = useEntityForm({
    initial: EMPTY_RECIPIENT_FORM,
    validate: validateRecipientForm,
    toPayload: toRecipientPayload,
    failMessage: "Gagal memperbarui data penerima bansos.",
    submit: (payload) =>
      recipient
        ? recipientApi.update(recipient.id, payload)
        : Promise.resolve<ApiResult<Recipient>>({ ok: false }),
    onSuccess: () => {
      // Response PATCH tidak memasking no. KK, jadi muat ulang list alih-alih merge.
      onSuccess();
      onClose();
    },
  });

  const { reset } = form;
  useEffect(() => {
    if (open && recipient) reset(toRecipientFormValues(recipient));
  }, [open, recipient, reset]);

  return (
    <RecipientFormModal
      open={open}
      onClose={onClose}
      idPrefix="edit-recipient"
      title="Edit Penerima Bansos"
      description="Perbarui periode, status, atau keterangan penerimaan. Program dan Kartu Keluarga tidak dapat diubah."
      labels={{ cancel: "Batal", submit: "Simpan Perubahan", submitting: "Menyimpan..." }}
      locked={
        recipient
          ? {
              program: recipient.program.nama ?? "-",
              family: `${getFamilyTitle(recipient)} · ${recipient.familyCard.noKk}`,
            }
          : undefined
      }
      form={form}
    />
  );
}
