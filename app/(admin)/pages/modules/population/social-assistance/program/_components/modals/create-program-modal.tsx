"use client";

import { useEntityForm } from "../../_hooks/use-entity-form";
import { programApi } from "../../_services/social-assistance-api";
import {
  EMPTY_PROGRAM_FORM,
  toProgramPayload,
  validateProgramForm,
} from "../../_utils/program-form";
import { ProgramFormModal } from "./program-form-modal";

type CreateProgramModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export function CreateProgramModal({ open, onClose, onSuccess }: CreateProgramModalProps) {
  const form = useEntityForm({
    initial: EMPTY_PROGRAM_FORM,
    validate: validateProgramForm,
    toPayload: toProgramPayload,
    failMessage: "Gagal menambahkan program bansos.",
    submit: programApi.create,
    resetOnSuccess: true,
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  return (
    <ProgramFormModal
      open={open}
      onClose={onClose}
      idPrefix="create-program"
      title="Tambah Program Bansos"
      description="Isi nama program dan penyelenggara untuk menambahkan program bantuan sosial baru."
      labels={{ cancel: "Batal", submit: "Simpan", submitting: "Menyimpan..." }}
      form={form}
    />
  );
}
