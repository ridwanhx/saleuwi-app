"use client";

import { useEffect, useState } from "react";
import { useResidentForm } from "../../_hooks/use-resident-form";
import { kkApi, residentApi } from "../../_services/resident-api";
import type { KkOption, ReferencesState } from "../../_types/resident";
import { toCreatePayload } from "../../_utils/resident-form";
import { ResidentFormModal } from "./resident-form-modal";

type CreateResidentModalProps = {
  open: boolean;
  references: ReferencesState;
  onClose: () => void;
  onSuccess: () => void;
};

export function CreateResidentModal({
  open,
  references,
  onClose,
  onSuccess,
}: CreateResidentModalProps) {
  const [kkOptions, setKkOptions] = useState<KkOption[]>([]);

  const form = useResidentForm({
    mode: "create",
    failMessage: "Gagal menambahkan warga",
    submit: (values) => residentApi.create(toCreatePayload(values)),
    resetOnSuccess: true,
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  // Daftar KK dimuat setiap modal dibuka agar KK yang baru dibuat langsung muncul.
  const { setError } = form;
  useEffect(() => {
    if (!open) return;
    let active = true;
    kkApi
      .listActive()
      .then((result) => {
        if (!active) return;
        if (result.ok && Array.isArray(result.data)) setKkOptions(result.data);
        else setError(result.message || "Gagal memuat daftar Kartu Keluarga.");
      })
      .catch(() => active && setError("Gagal memuat daftar Kartu Keluarga."));
    return () => {
      active = false;
    };
  }, [open, setError]);

  return (
    <ResidentFormModal
      open={open}
      onClose={onClose}
      mode="create"
      idPrefix="create-resident"
      title="Tambah Warga"
      description="Daftarkan warga baru ke Kartu Keluarga yang aktif. NIK disimpan terenkripsi."
      labels={{ cancel: "Batal", submit: "Simpan", submitting: "Menyimpan..." }}
      form={form}
      references={references}
      kkOptions={kkOptions}
    />
  );
}
