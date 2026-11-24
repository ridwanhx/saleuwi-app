"use client";

import type { FormEvent } from "react";
import { LevelScope } from "@/app/generated/prisma/client";
import {
  RoleOption,
  RtOption,
  RwOption,
  UserOption,
  UserRoleFormState,
} from "../../_types/user-role";
import { LEVEL_SCOPE_LABELS } from "../../_constants/user-role";
import { FormError } from "../shared/form-error";
import { Button } from "@/components/ui";

interface UserRoleFormModalProps {
  open: boolean;
  title: string;
  submitLabel: string;
  mode: "assign" | "edit";
  values: UserRoleFormState;
  errors: Record<string, string>;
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
}

export function UserRoleFormModal({
  open,
  title,
  submitLabel,
  mode,
  values,
  errors,
  submitting = false,
  users = [],
  roles = [],
  rws = [],
  rts = [],
  onChangeField,
  onSubmit,
  onClose,
}: UserRoleFormModalProps) {
  if (!open) return null;

  const selectedRole = roles.find((r) => String(r.id) === values.roleId);
  const activeScope: LevelScope | undefined = selectedRole?.levelScope;

  const filteredRts = values.rwId
    ? rts.filter((rt) => rt.rwId === values.rwId)
    : rts;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-lg border bg-white p-5 shadow-lg">
        <div className="flex items-center justify-between border-b pb-3">
          <h2 className="text-base font-semibold text-neutral-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-neutral-500 hover:text-neutral-800"
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block font-medium text-neutral-700">
              User
            </label>
            {users.length > 0 ? (
              <select
                value={values.userId}
                disabled={mode === "edit" || submitting}
                onChange={(e) => onChangeField("userId", e.target.value)}
                className="w-full rounded-md border px-3 py-1.5 disabled:bg-neutral-100"
              >
                <option value="">Pilih User</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.namaLengkap ?? u.email ?? u.nik ?? u.noHp ?? u.id}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={values.userId}
                disabled={mode === "edit" || submitting}
                onChange={(e) => onChangeField("userId", e.target.value)}
                placeholder="Masukkan User ID (UUID)"
                className="w-full rounded-md border px-3 py-1.5 disabled:bg-neutral-100"
              />
            )}
            <FormError message={errors.userId} />
          </div>

          <div>
            <label className="mb-1 block font-medium text-neutral-700">
              Role
            </label>
            {roles.length > 0 ? (
              <select
                value={values.roleId}
                disabled={mode === "edit" || submitting}
                onChange={(e) => onChangeField("roleId", e.target.value)}
                className="w-full rounded-md border px-3 py-1.5 disabled:bg-neutral-100"
              >
                <option value="">Pilih Role</option>
                {roles.map((role) => (
                  <option key={role.id} value={String(role.id)}>
                    {role.nama ?? role.kode ?? `Role #${role.id}`} (
                    {LEVEL_SCOPE_LABELS[role.levelScope]})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                min={1}
                value={values.roleId}
                disabled={mode === "edit" || submitting}
                onChange={(e) => onChangeField("roleId", e.target.value)}
                placeholder="Masukkan Role ID"
                className="w-full rounded-md border px-3 py-1.5 disabled:bg-neutral-100"
              />
            )}
            <FormError message={errors.roleId} />
          </div>

          {(activeScope === "RW" || activeScope === "RT" || !activeScope) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-medium text-neutral-700">
                  RW {activeScope === "RW" ? "*" : ""}
                </label>
                {rws.length > 0 ? (
                  <select
                    value={values.rwId}
                    disabled={submitting}
                    onChange={(e) => {
                      onChangeField("rwId", e.target.value);
                      onChangeField("rtId", "");
                    }}
                    className="w-full rounded-md border px-3 py-1.5"
                  >
                    <option value="">Pilih RW</option>
                    {rws.map((rw) => (
                      <option key={rw.id} value={rw.id}>
                        RW {rw.kode} - {rw.nama}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={values.rwId}
                    disabled={submitting}
                    onChange={(e) => onChangeField("rwId", e.target.value)}
                    placeholder="RW ID (UUID)"
                    className="w-full rounded-md border px-3 py-1.5"
                  />
                )}
                <FormError message={errors.rwId} />
              </div>

              <div>
                <label className="mb-1 block font-medium text-neutral-700">
                  RT {activeScope === "RT" ? "*" : ""}
                </label>
                {rts.length > 0 ? (
                  <select
                    value={values.rtId}
                    disabled={submitting}
                    onChange={(e) => onChangeField("rtId", e.target.value)}
                    className="w-full rounded-md border px-3 py-1.5"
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
                  <input
                    type="text"
                    value={values.rtId}
                    disabled={submitting}
                    onChange={(e) => onChangeField("rtId", e.target.value)}
                    placeholder="RT ID (UUID)"
                    className="w-full rounded-md border px-3 py-1.5"
                  />
                )}
                <FormError message={errors.rtId} />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-neutral-700">
                Berlaku Mulai *
              </label>
              <input
                type="date"
                value={values.berlakuMulai}
                disabled={submitting}
                onChange={(e) => onChangeField("berlakuMulai", e.target.value)}
                className="w-full rounded-md border px-3 py-1.5"
              />
              <FormError message={errors.berlakuMulai} />
            </div>

            <div>
              <label className="mb-1 block font-medium text-neutral-700">
                Berlaku Sampai
              </label>
              <input
                type="date"
                value={values.berlakuSampai}
                disabled={submitting}
                onChange={(e) => onChangeField("berlakuSampai", e.target.value)}
                className="w-full rounded-md border px-3 py-1.5"
              />
              <FormError message={errors.berlakuSampai} />
            </div>
          </div>

          {mode === "assign" && (
            <label className="flex items-center gap-2 pt-1 text-xs text-neutral-700">
              <input
                type="checkbox"
                checked={values.deactivatePreviousSameRole}
                disabled={submitting}
                onChange={(e) =>
                  onChangeField("deactivatePreviousSameRole", e.target.checked)
                }
              />
              Nonaktifkan penugasan role yang sama sebelumnya pada scope ini
            </label>
          )}

          <div className="flex justify-end gap-2 border-t pt-3">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={onClose}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Menyimpan..." : submitLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}