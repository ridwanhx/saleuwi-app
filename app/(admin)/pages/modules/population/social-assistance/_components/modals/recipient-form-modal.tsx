"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import {
  RECIPIENT_STATUS_LABEL,
  RECIPIENT_STATUSES,
} from "../../_constants/social-assistance";
import type { EntityFormState } from "../../_hooks/use-entity-form";
import type {
  FamilyCardOption,
  Program,
  RecipientFormValues,
  RecipientStatus,
} from "../../_types/social-assistance";
import { FormError } from "../shared/form-error";
import { Field, FormSection, SELECT_CLASS, TEXTAREA_CLASS } from "../shared/form-layout";

type RecipientFormModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  idPrefix: string;
  labels: { cancel: string; submit: string; submitting: string };
  form: EntityFormState<RecipientFormValues>;
  /** Pilihan program (mode create). */
  programs?: Program[];
  /** Pilihan KK aktif (mode create). */
  familyCards?: FamilyCardOption[];
  loadingFamilyCards?: boolean;
  /** Diisi pada mode edit: program & KK tidak bisa diubah, hanya ditampilkan. */
  locked?: { program: string; family: string };
};

export function RecipientFormModal({
  open,
  onClose,
  title,
  description,
  idPrefix,
  labels,
  form,
  programs = [],
  familyCards = [],
  loadingFamilyCards = false,
  locked,
}: RecipientFormModalProps) {
  const { values, setField, submitting } = form;
  const formId = `${idPrefix}-form`;
  const activePrograms = programs.filter((p) => p.isAktif);

  const handleClose = () => {
    if (submitting) return;
    form.setError(null);
    onClose();
  };

  const formatKkLabel = (kk: FamilyCardOption) =>
    `${kk.noKk} – ${kk.kepalaKeluarga?.namaLengkap ?? "Belum ada kepala keluarga"} · ${kk.alamatJalan} No. ${kk.nomorRumah}`;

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

        <FormSection title="Program & Kartu Keluarga">
          {locked ? (
            <>
              <Field id={`${idPrefix}-program`} label="Program Bansos" className="sm:col-span-2">
                <Input id={`${idPrefix}-program`} value={locked.program} disabled readOnly />
              </Field>
              <Field id={`${idPrefix}-kk`} label="Kartu Keluarga" className="sm:col-span-2">
                <Input id={`${idPrefix}-kk`} value={locked.family} disabled readOnly />
              </Field>
            </>
          ) : (
            <>
              <Field
                id={`${idPrefix}-program`}
                label="Program Bansos"
                hint="Hanya program aktif yang ditampilkan."
                className="sm:col-span-2"
              >
                <select
                  id={`${idPrefix}-program`}
                  value={values.programBansosId}
                  onChange={(e) => setField("programBansosId", e.target.value)}
                  disabled={submitting}
                  className={SELECT_CLASS}
                >
                  <option value="">Pilih program</option>
                  {activePrograms.map((program) => (
                    <option key={program.id} value={program.id}>
                      {program.nama}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                id={`${idPrefix}-kkId`}
                label="Kartu Keluarga"
                hint="Hanya Kartu Keluarga berstatus aktif di wilayah Anda yang ditampilkan."
                className="sm:col-span-2"
              >
                <select
                  id={`${idPrefix}-kkId`}
                  value={values.kkId}
                  onChange={(e) => setField("kkId", e.target.value)}
                  disabled={submitting || loadingFamilyCards}
                  className={SELECT_CLASS}
                >
                  <option value="">
                    {loadingFamilyCards ? "Memuat daftar Kartu Keluarga..." : "Pilih Kartu Keluarga"}
                  </option>
                  {familyCards.map((kk) => (
                    <option key={kk.id} value={kk.id}>
                      {formatKkLabel(kk)}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          )}
        </FormSection>

        <FormSection title="Periode & Status">
          <Field id={`${idPrefix}-periodeMulai`} label="Periode Mulai">
            <Input
              id={`${idPrefix}-periodeMulai`}
              type="date"
              value={values.periodeMulai}
              onChange={(e) => setField("periodeMulai", e.target.value)}
              disabled={submitting}
            />
          </Field>

          <Field
            id={`${idPrefix}-periodeSelesai`}
            label="Periode Selesai"
            hint="Kosongkan bila belum berakhir."
          >
            <Input
              id={`${idPrefix}-periodeSelesai`}
              type="date"
              min={values.periodeMulai || undefined}
              value={values.periodeSelesai}
              onChange={(e) => setField("periodeSelesai", e.target.value)}
              disabled={submitting}
            />
          </Field>

          <Field id={`${idPrefix}-status`} label="Status Penerimaan" className="sm:col-span-2">
            <select
              id={`${idPrefix}-status`}
              value={values.status}
              onChange={(e) => setField("status", e.target.value as RecipientStatus)}
              disabled={submitting}
              className={SELECT_CLASS}
            >
              {RECIPIENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {RECIPIENT_STATUS_LABEL[status]}
                </option>
              ))}
            </select>
          </Field>
        </FormSection>

        <FormSection title="Keterangan">
          <Field id={`${idPrefix}-noReferensi`} label="No. Referensi" className="sm:col-span-2">
            <Input
              id={`${idPrefix}-noReferensi`}
              type="text"
              maxLength={60}
              placeholder="Nomor surat / SK / kartu penerima"
              value={values.noReferensi}
              onChange={(e) => setField("noReferensi", e.target.value)}
              disabled={submitting}
            />
          </Field>

          <Field id={`${idPrefix}-catatan`} label="Catatan" className="sm:col-span-2">
            <textarea
              id={`${idPrefix}-catatan`}
              maxLength={1000}
              rows={3}
              placeholder="Catatan tambahan (opsional)"
              value={values.catatan}
              onChange={(e) => setField("catatan", e.target.value)}
              disabled={submitting}
              className={TEXTAREA_CLASS}
            />
          </Field>
        </FormSection>
      </form>
    </Modal>
  );
}