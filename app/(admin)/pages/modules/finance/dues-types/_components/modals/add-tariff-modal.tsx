"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useEffect, useState, type FormEvent } from "react";
import { duesTypeApi } from "../../_services/dues-type-api";
import type { TariffFormValues } from "../../_types/dues-type";
import { EMPTY_TARIFF_FORM, toTariffPayload, validateTariff } from "../../_utils/dues-type-form";
import { FormSection } from "../shared/form-field";
import { FormError } from "../shared/form-error";
import { TariffFields } from "../shared/tariff-fields";

const FORM_ID = "add-tariff-form";

type AddTariffModalProps = {
  open: boolean;
  duesTypeId: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
};

export function AddTariffModal({ open, duesTypeId, onClose, onSuccess }: AddTariffModalProps) {
  const [values, setValues] = useState<TariffFormValues>(EMPTY_TARIFF_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setValues(EMPTY_TARIFF_FORM);
      setError(null);
    }
  }, [open]);

  const handleClose = () => {
    if (submitting) return;
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const invalid = validateTariff(values);
    if (invalid) {
      setError(invalid);
      return;
    }

    setSubmitting(true);
    try {
      const result = await duesTypeApi.addTariff(duesTypeId, toTariffPayload(values));
      if (!result.ok) {
        setError(result.message || "Gagal menambahkan tarif iuran.");
        return;
      }
      onClose();
      onSuccess("Tarif iuran berhasil ditambahkan.");
    } catch (err) {
      console.error("Gagal menambahkan tarif iuran:", err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Tambah Tarif"
      description="Tambahkan tarif per kategori. Tanggal berlaku menentukan tarif mana yang dipakai saat tagihan dibuat."
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" form={FORM_ID} disabled={submitting}>
            {submitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className="space-y-5 px-1 py-1" onSubmit={handleSubmit}>
        <FormError message={error} />

        <FormSection title="Tarif Baru">
          <TariffFields
            idPrefix="add-tariff"
            values={values}
            disabled={submitting}
            onChange={(key, value) => setValues((prev) => ({ ...prev, [key]: value }))}
          />
        </FormSection>
      </form>
    </Modal>
  );
}
