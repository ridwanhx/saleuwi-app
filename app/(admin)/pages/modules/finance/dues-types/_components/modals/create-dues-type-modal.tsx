"use client";

import { useEffect } from "react";
import { useDuesTypeForm } from "../../_hooks/use-dues-type-form";
import { duesTypeApi } from "../../_services/dues-type-api";
import type { RtOption } from "../../_types/dues-type";
import { EMPTY_DUES_TYPE_FORM, toCreatePayload } from "../../_utils/dues-type-form";
import { DuesTypeFormModal } from "./dues-type-form-modal";

type CreateDuesTypeModalProps = {
  open: boolean;
  rtOptions: RtOption[];
  onClose: () => void;
  onSuccess: () => void;
};

export function CreateDuesTypeModal({
  open,
  rtOptions,
  onClose,
  onSuccess,
}: CreateDuesTypeModalProps) {
  const form = useDuesTypeForm({
    mode: "create",
    failMessage: "Gagal membuat jenis iuran.",
    submit: (values) => duesTypeApi.create(toCreatePayload(values)),
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  // Satu RT saja: pilih otomatis.
  const defaultRtId = rtOptions.length === 1 ? rtOptions[0].id : "";
  const { reset } = form;
  useEffect(() => {
    if (open) reset({ ...EMPTY_DUES_TYPE_FORM, rtId: defaultRtId });
  }, [open, defaultRtId, reset]);

  return (
    <DuesTypeFormModal
      open={open}
      onClose={onClose}
      idPrefix="create-dues-type"
      mode="create"
      title="Tambah Jenis Iuran"
      description="Isi data jenis iuran. Tarif awal bersifat opsional dan dapat ditambahkan nanti dari halaman detail."
      labels={{ cancel: "Batal", submit: "Simpan", submitting: "Menyimpan..." }}
      form={form}
      rtOptions={rtOptions}
    />
  );
}
