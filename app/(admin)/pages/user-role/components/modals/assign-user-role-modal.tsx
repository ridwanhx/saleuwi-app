"use client";

import { useEffect, type FormEvent } from "react";
import { useUserRoleForm } from "../../_hooks/use-user-role-form";
import type {
  AssignUserRolePayload,
  RoleOption,
  RtOption,
  RwOption,
  UserOption,
} from "../../_types/user-role";
import { toAssignUserRolePayload } from "../../_utils/user-role-form";
import { UserRoleFormModal } from "./user-role-form-modal";

type AssignUserRoleModalProps = {
  open: boolean;
  defaultUserId?: string;
  submitting?: boolean;
  users?: UserOption[];
  roles?: RoleOption[];
  rws?: RwOption[];
  rts?: RtOption[];
  onSubmit: (payload: AssignUserRolePayload) => Promise<unknown>;
  onClose: () => void;
};

export function AssignUserRoleModal({
  open,
  defaultUserId = "",
  submitting = false,
  users,
  roles = [],
  rws,
  rts,
  onSubmit,
  onClose,
}: AssignUserRoleModalProps) {
  const form = useUserRoleForm({ userId: defaultUserId });
  const { values, resetFromItem, setField, validate, setError } = form;

  useEffect(() => {
    if (!open) return;
    resetFromItem(null);
    if (defaultUserId) setField("userId", defaultUserId);
  }, [open, defaultUserId, resetFromItem, setField]);

  const selectedRole = roles.find((r) => String(r.id) === values.roleId);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!validate(selectedRole?.levelScope)) return;

    try {
      await onSubmit(toAssignUserRolePayload(values));
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menetapkan role.");
    }
  };

  return (
    <UserRoleFormModal
      open={open}
      idPrefix="assign-user-role"
      title="Assign Role ke User"
      description="Tetapkan role beserta scope wilayah dan masa berlakunya."
      labels={{ cancel: "Batal", submit: "Simpan Penugasan", submitting: "Menyimpan..." }}
      mode="assign"
      values={values}
      errors={form.errors}
      error={form.error}
      submitting={submitting}
      users={users}
      roles={roles}
      rws={rws}
      rts={rts}
      onChangeField={setField}
      onSubmit={handleSubmit}
      onClose={onClose}
    />
  );
}
