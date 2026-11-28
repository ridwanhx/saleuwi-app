"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { ReactNode } from "react";
import { FormError } from "../shared/form-error";
import type { KkFormState } from "../../_hooks/use-kk-form";
import { useRtOptions } from "../../_hooks/use-rt-options";
import { formatWilayah } from "../../_utils/kk-formatters";

type KkFormModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  /** Prefix id form & input, mis. "create-kk" -> id="create-kk-noKk". */
  idPrefix: string;
  labels: { cancel: string; submit: string; submitting: string };
  /** Placeholder field No. KK (saat edit: nomor lama ter-masking). */
  noKkPlaceholder: string;
  form: KkFormState;
};

const SELECT_CLASS =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}

export function KkFormModal({
  open,
  onClose,
  title,
  description,
  idPrefix,
  labels,
  noKkPlaceholder,
  form,
}: KkFormModalProps) {
  const { values, setField, submitting } = form;
  const rt = useRtOptions(open);
  const formId = `${idPrefix}-form`;
  const id = (name: string) => `${idPrefix}-${name}`;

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
      <form id={formId} className="space-y-4" onSubmit={form.handleSubmit}>
        <FormError message={form.error ?? rt.error} />

        <Field id={id("noKk")} label="No. KK">
          <Input
            id={id("noKk")}
            type="text"
            inputMode="numeric"
            maxLength={16}
            placeholder={noKkPlaceholder}
            value={values.noKk}
            onChange={(e) => setField("noKk", e.target.value)}
            disabled={submitting}
          />
        </Field>

        <Field id={id("rtId")} label="RT / RW">
          <select
            id={id("rtId")}
            value={values.rtId}
            onChange={(e) => setField("rtId", e.target.value)}
            disabled={submitting || rt.loading}
            className={SELECT_CLASS}
          >
            <option value="">{rt.loading ? "Memuat daftar RT..." : "Pilih RT"}</option>
            {rt.options.map((option) => (
              <option key={option.id} value={option.id}>
                {formatWilayah(option)}
              </option>
            ))}
          </select>
        </Field>

        <Field id={id("alamatJalan")} label="Alamat (jalan)">
          <Input
            id={id("alamatJalan")}
            type="text"
            maxLength={150}
            placeholder="Contoh: Jl. Mawar"
            value={values.alamatJalan}
            onChange={(e) => setField("alamatJalan", e.target.value)}
            disabled={submitting}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field id={id("blok")} label="Blok">
            <Input
              id={id("blok")}
              type="text"
              maxLength={20}
              placeholder="Opsional"
              value={values.blok}
              onChange={(e) => setField("blok", e.target.value)}
              disabled={submitting}
            />
          </Field>
          <Field id={id("nomorRumah")} label="No. Rumah">
            <Input
              id={id("nomorRumah")}
              type="text"
              maxLength={20}
              placeholder="Contoh: 12"
              value={values.nomorRumah}
              onChange={(e) => setField("nomorRumah", e.target.value)}
              disabled={submitting}
            />
          </Field>
          <Field id={id("kodePos")} label="Kode Pos">
            <Input
              id={id("kodePos")}
              type="text"
              inputMode="numeric"
              maxLength={10}
              placeholder="Opsional"
              value={values.kodePos}
              onChange={(e) => setField("kodePos", e.target.value)}
              disabled={submitting}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id={id("tanggalTerdaftar")} label="Tanggal Terdaftar">
            <Input
              id={id("tanggalTerdaftar")}
              type="date"
              value={values.tanggalTerdaftar}
              onChange={(e) => setField("tanggalTerdaftar", e.target.value)}
              disabled={submitting}
            />
          </Field>
          <Field id={id("tanggalDikeluarkan")} label="Tanggal KK Dikeluarkan">
            <Input
              id={id("tanggalDikeluarkan")}
              type="date"
              value={values.tanggalDikeluarkan}
              onChange={(e) => setField("tanggalDikeluarkan", e.target.value)}
              disabled={submitting}
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
