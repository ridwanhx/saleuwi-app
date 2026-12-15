"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useEffect, useState, type FormEvent } from "react";
import { duesTypeApi } from "../../_services/dues-type-api";
import type { Tariff } from "../../_types/dues-type";
import { formatRupiah, todayISO } from "../../_utils/dues-type-formatters";
import { Field } from "../shared/form-field";
import { FormError } from "../shared/form-error";

const FORM_ID = "close-tariff-form";

type CloseTariffModalProps = {
  open: boolean;
  tariff: Tariff | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
};

export function CloseTariffModal({ open, tariff, onClose, onSuccess }: CloseTariffModalProps) {
  const [date, setDate] = useState(todayISO());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const minDate = tariff?.berlakuMulai.slice(0, 10);

  useEffect(() => {
    if (open) {
      setDate(todayISO());
      setError(null);
    }
  }, [open]);

  const handleClose = () => {
    if (submitting) return;
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!tariff) return;
    setError(null);

    if (!date || (minDate && date < minDate)) {
      setError("Tanggal berakhir harus sama dengan atau setelah tanggal mulai tarif.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await duesTypeApi.closeTariff(tariff.id, date);
      if (!result.ok) {
        setError(result.message || "Gagal menutup masa berlaku tarif.");
        return;
      }
      onClose();
      onSuccess("Masa berlaku tarif berhasil ditutup.");
    } catch (err) {
      console.error("Gagal menutup masa berlaku tarif:", err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Tutup Masa Berlaku Tarif"
      description={
        tariff
          ? `${tariff.namaKategori} · ${formatRupiah(tariff.nominal)}. Tagihan baru setelah tanggal ini tidak lagi memakai tarif ini.`
          : undefined
      }
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" form={FORM_ID} variant="destructive" disabled={submitting || !tariff}>
            {submitting ? "Menyimpan..." : "Tutup Tarif"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className="space-y-4 px-1 py-1" onSubmit={handleSubmit}>
        <FormError message={error} />

        <Field id="close-tariff-date" label="Berlaku Sampai">
          <Input
            id="close-tariff-date"
            type="date"
            min={minDate}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            disabled={submitting}
          />
        </Field>
      </form>
    </Modal>
  );
}
