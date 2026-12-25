"use client";

import { useEffect, useState } from "react";
import { useEntityForm } from "../../_hooks/use-entity-form";
import { familyCardApi, recipientApi } from "../../_services/social-assistance-api";
import type { FamilyCardOption, Program } from "../../_types/social-assistance";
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

export function CreateRecipientModal({
  open,
  programs,
  onClose,
  onSuccess,
}: CreateRecipientModalProps) {
  const [familyCards, setFamilyCards] = useState<FamilyCardOption[]>([]);
  const [loadingFamilyCards, setLoadingFamilyCards] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const load = async () => {
      setLoadingFamilyCards(true);
      const res = await familyCardApi.listActive();
      if (!cancelled && res.ok && Array.isArray(res.data)) {
        setFamilyCards(res.data);
      }
      if (!cancelled) setLoadingFamilyCards(false);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [open]);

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
      familyCards={familyCards}
      loadingFamilyCards={loadingFamilyCards}
      form={form}
    />
  );
}