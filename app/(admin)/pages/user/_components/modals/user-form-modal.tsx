"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { ReactNode } from "react";
import { USER_STATUSES } from "../../_constants/user";
import type { UserFormState } from "../../_hooks/use-user-form";
import type { UserStatus } from "../../_types/user";
import { FormError } from "../shared/form-error";

type UserFormModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  /** Prefix id form & input, mis. "create-user" -> id="create-user-nik". */
  idPrefix: string;
  labels: { cancel: string; submit: string; submitting: string };
  form: UserFormState;
};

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

export function UserFormModal({
  open,
  onClose,
  title,
  description,
  idPrefix,
  labels,
  form,
}: UserFormModalProps) {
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
      <form id={formId} className="space-y-4" onSubmit={form.handleSubmit}>
        <FormError message={form.error} />

        <Field id={`${idPrefix}-nik`} label="NIK">
          <Input
            id={`${idPrefix}-nik`}
            type="text"
            inputMode="numeric"
            maxLength={20}
            placeholder="Masukkan NIK"
            value={values.nik}
            onChange={(e) => setField("nik", e.target.value)}
            disabled={submitting}
          />
        </Field>

        <Field id={`${idPrefix}-noHp`} label="No. HP (WhatsApp)">
          <Input
            id={`${idPrefix}-noHp`}
            type="tel"
            maxLength={16}
            placeholder="Masukkan Nomor HP"
            value={values.noHp}
            onChange={(e) => setField("noHp", e.target.value)}
            disabled={submitting}
          />
        </Field>

        <Field id={`${idPrefix}-email`} label="Email">
          <Input
            id={`${idPrefix}-email`}
            type="email"
            placeholder="Masukkan Email"
            value={values.email}
            onChange={(e) => setField("email", e.target.value)}
            disabled={submitting}
          />
        </Field>

        <Field id={`${idPrefix}-status`} label="Status Akun">
          <select
            id={`${idPrefix}-status`}
            value={values.status}
            onChange={(e) => setField("status", e.target.value as UserStatus)}
            disabled={submitting}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {USER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </Field>
      </form>
    </Modal>
  );
}
