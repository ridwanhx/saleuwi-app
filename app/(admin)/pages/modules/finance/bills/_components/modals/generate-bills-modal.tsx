"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useFormSubmit } from "../../_hooks/use-form-submit";
import { billApi } from "../../_services/bills-api";
import type { DuesTypeOption } from "../../_types/bills";
import { currentPeriode, getRtOptions } from "../../_utils/bills-formatters";
import { Field, FormSection, SELECT_CLASS } from "../shared/form-field";
import { FormError } from "../shared/form-error";

type GenerateBillsModalProps = {
  open: boolean;
  /** Hanya jenis iuran aktif. */
  duesTypes: DuesTypeOption[];
  onClose: () => void;
  onSuccess: (message: string) => void;
};

const FORM_ID = "generate-bills-form";

const emptyValues = (rtId = "") => ({
  rtId,
  periode: currentPeriode(),
  jenisIuranId: "",
  jatuhTempo: "",
});

export function GenerateBillsModal({ open, duesTypes, onClose, onSuccess }: GenerateBillsModalProps) {
  const { submitting, error, setError, run } = useFormSubmit();
  const rtOptions = useMemo(() => getRtOptions(duesTypes), [duesTypes]);
  const [values, setValues] = useState(emptyValues);

  useEffect(() => {
    if (open) setValues(emptyValues(rtOptions.length === 1 ? rtOptions[0].id : ""));
  }, [open, rtOptions]);

  const setField = (key: keyof typeof values, value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleClose = () => {
    if (submitting) return;
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!values.rtId) return setError("RT wajib dipilih.");
    if (!values.periode) return setError("Periode wajib diisi.");

    const result = await run(
      () =>
        billApi.generate({
          rtId: values.rtId,
          periode: values.periode,
          jenisIuranId: values.jenisIuranId || undefined,
          jatuhTempo: values.jatuhTempo || undefined,
        }),
      "Gagal melakukan generate tagihan.",
    );
    if (!result) return;

    onSuccess(result.message || "Generate tagihan selesai.");
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Generate Tagihan Bulanan"
      description="Buat tagihan untuk semua langganan aktif pada periode terpilih. Aman dijalankan ulang: tagihan yang sudah ada dilewati."
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" form={FORM_ID} disabled={submitting}>
            {submitting ? "Memproses..." : "Generate"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className="space-y-5 px-1 py-1" onSubmit={handleSubmit}>
        <FormError message={error} />

        <FormSection title="Cakupan Tagihan">
          <Field id="generate-rt" label="RT" className="sm:col-span-2">
            <select
              id="generate-rt"
              value={values.rtId}
              onChange={(e) => setValues({ ...values, rtId: e.target.value, jenisIuranId: "" })}
              disabled={submitting}
              className={SELECT_CLASS}
            >
              <option value="">Pilih RT</option>
              {rtOptions.map((rt) => (
                <option key={rt.id} value={rt.id}>
                  {rt.label}
                </option>
              ))}
            </select>
          </Field>

          <Field id="generate-periode" label="Periode">
            <Input
              id="generate-periode"
              type="month"
              value={values.periode}
              onChange={(e) => setField("periode", e.target.value)}
              disabled={submitting}
            />
          </Field>

          <Field
            id="generate-jatuh-tempo"
            label="Jatuh Tempo"
            hint="Kosongkan untuk default (tanggal 10 periode tersebut)."
          >
            <Input
              id="generate-jatuh-tempo"
              type="date"
              value={values.jatuhTempo}
              onChange={(e) => setField("jatuhTempo", e.target.value)}
              disabled={submitting}
            />
          </Field>

          <Field
            id="generate-jenis"
            label="Jenis Iuran"
            hint="Kosongkan untuk semua jenis iuran pada RT ini."
            className="sm:col-span-2"
          >
            <select
              id="generate-jenis"
              value={values.jenisIuranId}
              onChange={(e) => setField("jenisIuranId", e.target.value)}
              disabled={submitting || !values.rtId}
              className={SELECT_CLASS}
            >
              <option value="">Semua jenis iuran</option>
              {duesTypes
                .filter((d) => d.rtId === values.rtId)
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.kode} — {d.nama}
                  </option>
                ))}
            </select>
          </Field>
        </FormSection>
      </form>
    </Modal>
  );
}
