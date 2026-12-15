"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DUES_TYPE_STATUSES, SELECT_CLASS } from "../../_constants/dues-type";
import type { DuesTypeFormState } from "../../_hooks/use-dues-type-form";
import type { DuesTypeStatus, FormMode, RtOption } from "../../_types/dues-type";
import { Field, FormSection } from "../shared/form-field";
import { FormError } from "../shared/form-error";
import { TariffFields } from "../shared/tariff-fields";

type DuesTypeFormModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  idPrefix: string;
  mode: FormMode;
  labels: { cancel: string; submit: string; submitting: string };
  form: DuesTypeFormState;
  rtOptions?: RtOption[];
};

export function DuesTypeFormModal({
  open,
  onClose,
  title,
  description,
  idPrefix,
  mode,
  labels,
  form,
  rtOptions = [],
}: DuesTypeFormModalProps) {
  const { values, setField, setTarifField, submitting } = form;
  const formId = `${idPrefix}-form`;
  const isCreate = mode === "create";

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

        <FormSection title="Informasi Iuran">
          {isCreate && (
            <Field
              id={`${idPrefix}-rt`}
              label="RT"
              hint={rtOptions.length === 0 ? "Belum ada RT yang dapat dipilih." : undefined}
              className="sm:col-span-2"
            >
              <select
                id={`${idPrefix}-rt`}
                value={values.rtId}
                onChange={(e) => setField("rtId", e.target.value)}
                disabled={submitting}
                className={SELECT_CLASS}
              >
                <option value="">Pilih RT</option>
                {rtOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
          )}

          <Field id={`${idPrefix}-kode`} label="Kode" hint="2–20 karakter, unik per RT.">
            <Input
              id={`${idPrefix}-kode`}
              type="text"
              maxLength={20}
              placeholder="SAMPAH"
              value={values.kode}
              onChange={(e) => setField("kode", e.target.value)}
              disabled={submitting}
              className="uppercase"
            />
          </Field>

          <Field id={`${idPrefix}-nama`} label="Nama Iuran">
            <Input
              id={`${idPrefix}-nama`}
              type="text"
              maxLength={100}
              placeholder="Iuran Sampah"
              value={values.nama}
              onChange={(e) => setField("nama", e.target.value)}
              disabled={submitting}
            />
          </Field>

          <Field id={`${idPrefix}-status`} label="Status" className="sm:col-span-2">
            <select
              id={`${idPrefix}-status`}
              value={values.status}
              onChange={(e) => setField("status", e.target.value as DuesTypeStatus)}
              disabled={submitting}
              className={SELECT_CLASS}
            >
              {DUES_TYPE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </Field>
        </FormSection>

        {isCreate && (
          <FormSection title="Tarif Awal (Opsional)">
            <TariffFields
              idPrefix={idPrefix}
              values={values.tarif}
              disabled={submitting}
              onChange={setTarifField}
            />
          </FormSection>
        )}
      </form>
    </Modal>
  );
}
