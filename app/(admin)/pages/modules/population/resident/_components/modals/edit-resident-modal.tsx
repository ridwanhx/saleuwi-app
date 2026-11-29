"use client";

import { useEffect, useState } from "react";
import { useResidentForm } from "../../_hooks/use-resident-form";
import { residentApi } from "../../_services/resident-api";
import type { ReferencesState, Resident } from "../../_types/resident";
import { toFormValues, toUpdatePayload } from "../../_utils/resident-form";
import { ResidentFormModal } from "./resident-form-modal";

type EditResidentModalProps = {
  open: boolean;
  resident: Resident | null;
  references: ReferencesState;
  onClose: () => void;
  onSuccess: () => void;
};

export function EditResidentModal({
  open,
  resident,
  references,
  onClose,
  onSuccess,
}: EditResidentModalProps) {
  const [loading, setLoading] = useState(false);

  const form = useResidentForm({
    mode: "update",
    failMessage: "Gagal memperbarui data warga.",
    submit: (values) =>
      resident
        ? residentApi.update(resident.id, toUpdatePayload(values))
        : Promise.resolve({ ok: false }),
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  // Baris daftar tidak memuat semua field: ambil detail lengkapnya saat modal dibuka.
  const { reset, setError } = form;
  useEffect(() => {
    if (!open || !resident) return;
    let active = true;
    setLoading(true);
    residentApi
      .detail(resident.id)
      .then((result) => {
        if (!active) return;
        if (result.ok && result.data) reset(toFormValues(result.data));
        else setError(result.message || "Gagal memuat data warga.");
      })
      .catch(() => active && setError("Terjadi kesalahan jaringan saat memuat data warga."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [open, resident, reset, setError]);

  return (
    <ResidentFormModal
      open={open}
      onClose={onClose}
      mode="update"
      idPrefix="edit-resident"
      title="Edit Warga"
      description="Perbarui data pribadi warga. Status tinggal diubah lewat menu Ubah Status."
      labels={{ cancel: "Batal", submit: "Simpan Perubahan", submitting: "Menyimpan..." }}
      form={form}
      references={references}
      loading={loading}
    />
  );
}
