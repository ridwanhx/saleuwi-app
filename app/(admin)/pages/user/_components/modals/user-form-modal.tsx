"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { useState, type ReactNode } from "react";
import { USER_STATUSES } from "../../_constants/user";
import type { UserFormState } from "../../_hooks/use-user-form";
import type { UserStatus } from "../../_types/user";
import { FormError } from "../shared/form-error";

type UserFormModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  idPrefix: string;
  labels: { cancel: string; submit: string; submitting: string };
  form: UserFormState;
};

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="border-b border-border/60 pb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      <div className="grid gap-3.5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-medium leading-none">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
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
  const [showPassword, setShowPassword] = useState(false);
  const formId = `${idPrefix}-form`;
  const isEdit = idPrefix.startsWith("edit");

  const handleClose = () => {
    if (submitting) return;
    setShowPassword(false);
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

        <FormSection title="Identitas & Kontak">
          <Field
            id={`${idPrefix}-nik`}
            label="NIK"
            hint="Opsional untuk akun pengurus non-warga."
            className="sm:col-span-2"
          >
            <Input
              id={`${idPrefix}-nik`}
              type="text"
              inputMode="numeric"
              maxLength={20}
              placeholder="16 digit NIK"
              value={values.nik}
              onChange={(e) => setField("nik", e.target.value)}
              disabled={submitting}
            />
          </Field>

          <Field id={`${idPrefix}-email`} label="Email">
            <Input
              id={`${idPrefix}-email`}
              type="email"
              placeholder="nama@contoh.com"
              value={values.email}
              onChange={(e) => setField("email", e.target.value)}
              disabled={submitting}
            />
          </Field>

          <Field id={`${idPrefix}-noHp`} label="No. HP (WhatsApp)">
            <Input
              id={`${idPrefix}-noHp`}
              type="tel"
              maxLength={16}
              placeholder="08xxxxxxxxxx"
              value={values.noHp}
              onChange={(e) => setField("noHp", e.target.value)}
              disabled={submitting}
            />
          </Field>
        </FormSection>

        <FormSection title="Keamanan & Status Akun">
          <Field
            id={`${idPrefix}-password`}
            label={isEdit ? "Password Baru" : "Password"}
            hint={
              isEdit
                ? "Kosongkan jika tidak ingin mengubah password."
                : "Minimal 8 karakter agar akun pengurus bisa langsung login, atau kosongkan bila aktivasi via Register."
            }
            className="sm:col-span-2"
          >
            <div className="relative">
              <Input
                id={`${idPrefix}-password`}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder={isEdit ? "••••••••" : "Minimal 8 karakter"}
                value={values.password}
                onChange={(e) => setField("password", e.target.value)}
                disabled={submitting}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>

          <Field id={`${idPrefix}-status`} label="Status Akun" className="sm:col-span-2">
            <select
              id={`${idPrefix}-status`}
              value={values.status}
              onChange={(e) => setField("status", e.target.value as UserStatus)}
              disabled={submitting}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
            >
              {USER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </Field>
        </FormSection>
      </form>
    </Modal>
  );
}