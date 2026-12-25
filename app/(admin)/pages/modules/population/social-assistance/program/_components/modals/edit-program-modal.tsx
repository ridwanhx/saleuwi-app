"use client";

import { useEffect } from "react";
import { useEntityForm } from "../../_hooks/use-entity-form";
import { programApi, type ApiResult } from "../../_services/social-assistance-api";
import type { Program } from "../../_types/social-assistance";
import {
  EMPTY_PROGRAM_FORM,
  toProgramFormValues,
  toProgramPayload,
  validateProgramForm,
} from "../../_utils/program-form";
import { ProgramFormModal } from "./program-form-modal";

type EditProgramModalProps = {
  open: boolean;
  program: Program | null;
  onClose: () => void;
  onSuccess: (updatedProgram: Program) => void;
};

export function EditProgramModal({ open, program, onClose, onSuccess }: EditProgramModalProps) {
  const form = useEntityForm({
    initial: EMPTY_PROGRAM_FORM,
    validate: validateProgramForm,
    toPayload: toProgramPayload,
    failMessage: "Gagal memperbarui program bansos.",
    submit: (payload) =>
      program
        ? programApi.update(program.id, payload)
        : Promise.resolve<ApiResult<Program>>({ ok: false }),
    onSuccess: (data, payload) => {
      if (!program) return;
      onSuccess({ ...program, ...payload, ...data });
      onClose();
    },
  });

  const { reset } = form;
  useEffect(() => {
    if (open && program) reset(toProgramFormValues(program));
  }, [open, program, reset]);

  return (
    <ProgramFormModal
      open={open}
      onClose={onClose}
      idPrefix="edit-program"
      title="Edit Program Bansos"
      description="Perbarui informasi atau status program bantuan sosial."
      labels={{ cancel: "Batal", submit: "Simpan Perubahan", submitting: "Menyimpan..." }}
      form={form}
    />
  );
}
