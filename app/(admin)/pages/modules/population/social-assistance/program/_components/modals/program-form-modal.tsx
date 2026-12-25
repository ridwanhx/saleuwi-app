"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { EntityFormState } from "../../_hooks/use-entity-form";
import type { ProgramFormValues } from "../../_types/social-assistance";
import { Field, FormSection, SELECT_CLASS, TEXTAREA_CLASS } from "../shared/form-layout";
import { FormError } from "../shared/form-error";

type ProgramFormModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  idPrefix: string;
  labels: { cancel: string; submit: string; submitting: string };
  form: EntityFormState<ProgramFormValues>;
};

export function ProgramFormModal({
  open,
  onClose,
  title,
  description,
  idPrefix,
  labels,
  form,
}: ProgramFormModalProps) {
  const { values, setField, submitting } = form;
  const formId = `${idPrefix}-form`;

  const handleClose = () => {
    if (submitting) return;
    form.setError(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      description={description}
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            {labels.cancel}
          </Button>
          <Button type="submit" form={formId} disabled={submitting}>
            {submitting ? labels.submitting : labels.submit}
          </Button>
        </>
      }
    >
      <form id={formId} className="space-y-5 px-1 py-1" onSubmit={form.handleSubmit}>
        <FormError message={form.error} />

        <FormSection title="Informasi Program">
          <Field id={`${idPrefix}-nama`} label="Nama Program" className="sm:col-span-2">
            <Input
              id={`${idPrefix}-nama`}
              type="text"
              maxLength={100}
              placeholder="Contoh: PKH, BPNT, BLT Dana Desa"
              value={values.nama}
              onChange={(e) => setField("nama", e.target.value)}
              disabled={submitting}
            />
          </Field>

          <Field id={`${idPrefix}-penyelenggara`} label="Penyelenggara" className="sm:col-span-2">
            <Input
              id={`${idPrefix}-penyelenggara`}
              type="text"
              maxLength={100}
              placeholder="Contoh: Kementerian Sosial"
              value={values.penyelenggara}
              onChange={(e) => setField("penyelenggara", e.target.value)}
              disabled={submitting}
            />
          </Field>

          <Field id={`${idPrefix}-deskripsi`} label="Deskripsi" className="sm:col-span-2">
            <textarea
              id={`${idPrefix}-deskripsi`}
              maxLength={1000}
              rows={3}
              placeholder="Keterangan singkat mengenai program"
              value={values.deskripsi}
              onChange={(e) => setField("deskripsi", e.target.value)}
              disabled={submitting}
              className={TEXTAREA_CLASS}
            />
          </Field>
        </FormSection>

        <FormSection title="Status Program">
          <Field
            id={`${idPrefix}-isAktif`}
            label="Status"
            hint="Hanya program aktif yang bisa dipilih saat mendaftarkan penerima."
            className="sm:col-span-2"
          >
            <select
              id={`${idPrefix}-isAktif`}
              value={String(values.isAktif)}
              onChange={(e) => setField("isAktif", e.target.value === "true")}
              disabled={submitting}
              className={SELECT_CLASS}
            >
              <option value="true">Aktif</option>
              <option value="false">Nonaktif</option>
            </select>
          </Field>
        </FormSection>
      </form>
    </Modal>
  );
}
