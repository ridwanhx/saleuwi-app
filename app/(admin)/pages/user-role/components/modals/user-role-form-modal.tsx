"use client";

import type { LevelScope } from "@/app/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { FormEvent, ReactNode } from "react";
import { LEVEL_SCOPE_LABELS } from "../../_constants/user-role";
import type {
  RoleOption,
  RtOption,
  RwOption,
  UserOption,
  UserRoleFormState,
} from "../../_types/user-role";
import { FormError } from "../shared/form-error";

const SELECT_CLASS =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";

type UserRoleFormModalProps = {
  open: boolean;
  title: string;
  description: string;
  idPrefix: string;
  labels: { cancel: string; submit: string; submitting: string };
  mode: "assign" | "edit";
  values: UserRoleFormState;
  errors: Record<string, string>;
  error?: string | null;
  submitting?: boolean;
  users?: UserOption[];
  roles?: RoleOption[];
  rws?: RwOption[];
  rts?: RtOption[];
  onChangeField: <K extends keyof UserRoleFormState>(
    field: K,
    value: UserRoleFormState[K]
  ) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function UserRoleFormModal({
  open,
  title,
  description,
  idPrefix,
  labels,
  mode,
  values,
  errors,
  error = null,
  submitting = false,
  users = [],
  roles = [],
  rws = [],
  rts = [],
  onChangeField,
  onSubmit,
  onClose,
}: UserRoleFormModalProps) {
  const formId = `${idPrefix}-form`;
  const lockedInEdit = mode === "edit" || submitting;

  const selectedRole = roles.find((r) => String(r.id) === values.roleId);
  const activeScope: LevelScope | undefined = selectedRole?.levelScope;
  const showRw = activeScope === "RW" || activeScope === "RT";
  const showRt = activeScope === "RT";
  const filteredRts = values.rwId ? rts.filter((rt) => rt.rwId === values.rwId) : rts;

  const handleClose = () => {
    if (!submitting) onClose();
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
      <form id={formId} className="space-y-4" onSubmit={onSubmit}>
        <FormError message={error} />

        <Field id={`${idPrefix}-user`} label="User" error={errors.userId}>
          {users.length > 0 ? (
            <select
              id={`${idPrefix}-user`}
              value={values.userId}
              disabled={lockedInEdit}
              onChange={(e) => onChangeField("userId", e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="">Pilih user</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.namaLengkap ?? u.email ?? u.nik ?? u.noHp ?? u.id}
                </option>
              ))}
            </select>
          ) : (
            <Input
              id={`${idPrefix}-user`}
              value={values.userId}
              disabled={lockedInEdit}
              onChange={(e) => onChangeField("userId", e.target.value)}
              placeholder="Masukkan User ID (UUID)"
            />
          )}
        </Field>

        <Field id={`${idPrefix}-role`} label="Role" error={errors.roleId}>
          {roles.length > 0 ? (
            <select
              id={`${idPrefix}-role`}
              value={values.roleId}
              disabled={lockedInEdit}
              onChange={(e) => {
                const nextRoleId = e.target.value;
                const nextRole = roles.find((r) => String(r.id) === nextRoleId);
                onChangeField("roleId", nextRoleId);
                if (!nextRole || nextRole.levelScope === "SELF") {
                  onChangeField("rwId", "");
                  onChangeField("rtId", "");
                } else if (nextRole.levelScope === "RW") {
                  onChangeField("rtId", "");
                }
              }}
              className={SELECT_CLASS}
            >
              <option value="">Pilih role</option>
              {roles.map((role) => (
                <option key={role.id} value={String(role.id)}>
                  {role.nama ?? role.kode ?? `Role #${role.id}`} ({LEVEL_SCOPE_LABELS[role.levelScope]})
                </option>
              ))}
            </select>
          ) : (
            <Input
              id={`${idPrefix}-role`}
              type="number"
              min={1}
              value={values.roleId}
              disabled={lockedInEdit}
              onChange={(e) => onChangeField("roleId", e.target.value)}
              placeholder="Masukkan Role ID"
            />
          )}
        </Field>

        {showRw && (
          <div className={`grid grid-cols-1 gap-4 ${showRt ? "sm:grid-cols-2" : ""}`}>
            <Field
              id={`${idPrefix}-rw`}
              label={activeScope === "RW" ? "RW *" : "RW"}
              error={errors.rwId}
            >
              {rws.length > 0 ? (
                <select
                  id={`${idPrefix}-rw`}
                  value={values.rwId}
                  disabled={submitting}
                  onChange={(e) => {
                    onChangeField("rwId", e.target.value);
                    onChangeField("rtId", "");
                  }}
                  className={SELECT_CLASS}
                >
                  <option value="">Pilih RW</option>
                  {rws.map((rw) => (
                    <option key={rw.id} value={rw.id}>
                      RW {rw.kode} - {rw.nama}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  id={`${idPrefix}-rw`}
                  value={values.rwId}
                  disabled={submitting}
                  onChange={(e) => onChangeField("rwId", e.target.value)}
                  placeholder="RW ID (UUID)"
                />
              )}
            </Field>

            {showRt && (
              <Field id={`${idPrefix}-rt`} label="RT *" error={errors.rtId}>
                {rts.length > 0 ? (
                  <select
                    id={`${idPrefix}-rt`}
                    value={values.rtId}
                    disabled={submitting}
                    onChange={(e) => onChangeField("rtId", e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Pilih RT</option>
                    {filteredRts.map((rt) => (
                      <option key={rt.id} value={rt.id}>
                        RT {String(rt.nomor).padStart(2, "0")}
                        {rt.nama ? ` - ${rt.nama}` : ""}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id={`${idPrefix}-rt`}
                    value={values.rtId}
                    disabled={submitting}
                    onChange={(e) => onChangeField("rtId", e.target.value)}
                    placeholder="RT ID (UUID)"
                  />
                )}
              </Field>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id={`${idPrefix}-mulai`} label="Berlaku Mulai *" error={errors.berlakuMulai}>
            <Input
              id={`${idPrefix}-mulai`}
              type="date"
              value={values.berlakuMulai}
              disabled={submitting}
              onChange={(e) => onChangeField("berlakuMulai", e.target.value)}
            />
          </Field>

          <Field id={`${idPrefix}-sampai`} label="Berlaku Sampai" error={errors.berlakuSampai}>
            <Input
              id={`${idPrefix}-sampai`}
              type="date"
              value={values.berlakuSampai}
              disabled={submitting}
              onChange={(e) => onChangeField("berlakuSampai", e.target.value)}
            />
          </Field>
        </div>

        {mode === "assign" && (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-primary"
              checked={values.deactivatePreviousSameRole}
              disabled={submitting}
              onChange={(e) => onChangeField("deactivatePreviousSameRole", e.target.checked)}
            />
            Nonaktifkan penugasan role yang sama sebelumnya pada scope ini
          </label>
        )}
      </form>
    </Modal>
  );
}