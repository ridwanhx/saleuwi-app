"use client";

import { useEffect } from "react";
import { useDuesTypeForm } from "../../_hooks/use-dues-type-form";
import { duesTypeApi } from "../../_services/dues-type-api";
import type { DuesType } from "../../_types/dues-type";
import { toFormValues, toUpdatePayload } from "../../_utils/dues-type-form";
import { DuesTypeFormModal } from "./dues-type-form-modal";

type EditDuesTypeModalProps = {
  open: boolean;
  duesType: DuesType | null;
  onClose: () => void;
  onSuccess: (updated: DuesType) => void;
};

export function EditDuesTypeModal({ open, duesType, onClose, onSuccess }: EditDuesTypeModalProps) {
  const form = useDuesTypeForm({
    mode: "edit",
    failMessage: "Gagal memperbarui jenis iuran.",
    submit: (values) =>
      duesType
        ? duesTypeApi.update(duesType.id, toUpdatePayload(values))
        : Promise.resolve({ ok: false }),
    onSuccess: (data, values) => {
      if (!duesType) return;
      const payload = toUpdatePayload(values);
      onSuccess({
        ...duesType,
        ...data,
        kode: data?.kode ?? payload.kode,
        nama: data?.nama ?? payload.nama,
        isAktif: data?.isAktif ?? payload.isAktif,
      });
      onClose();
    },
  });

  const { reset } = form;
  useEffect(() => {
    if (open && duesType) reset(toFormValues(duesType));
  }, [open, duesType, reset]);

  return (
    <DuesTypeFormModal
      open={open}
      onClose={onClose}
      idPrefix="edit-dues-type"
      mode="edit"
      title="Edit Jenis Iuran"
      description="Perbarui kode, nama, atau status jenis iuran. Nominal diatur lewat tarif di halaman detail."
      labels={{ cancel: "Batal", submit: "Simpan Perubahan", submitting: "Menyimpan..." }}
      form={form}
    />
  );
}
