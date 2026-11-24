"use client";

import { useEffect, type FormEvent } from "react";
import {
  AssignUserRolePayload,
  RoleOption,
  RtOption,
  RwOption,
  UserOption,
} from "../../_types/user-role";
import { toAssignUserRolePayload } from "../../_utils/user-role-form";
import { useUserRoleForm } from "../../_hooks/use-user-role-form";
import { UserRoleFormModal } from "./user-role-form-modal";

interface AssignUserRoleModalProps {
  open: boolean;
  defaultUserId?: string;
  submitting?: boolean;
  users?: UserOption[];
  roles?: RoleOption[];
  rws?: RwOption[];
  rts?: RtOption[];
  onSubmit: (payload: AssignUserRolePayload) => Promise<unknown>;
  onClose: () => void;
}

export function AssignUserRoleModal({
  open,
  defaultUserId = "",
  submitting = false,
  users = [],
  roles = [],
  rws = [],
  rts = [],
  onSubmit,
  onClose,
}: AssignUserRoleModalProps) {
  const { values, errors, setField, resetFromItem, validate } = useUserRoleForm({
    userId: defaultUserId,
  });

  useEffect(() => {
    if (open) {
      resetFromItem(null);
      if (defaultUserId) {
        setField("userId", defaultUserId);
      }
    }
  }, [open, defaultUserId, resetFromItem, setField]);

  const selectedRole = roles.find((r) => String(r.id) === values.roleId);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate(selectedRole?.levelScope)) return;

    await onSubmit(toAssignUserRolePayload(values));
    onClose();
  };

  return (
    <UserRoleFormModal
      open={open}
      title="Assign Role ke User"
      submitLabel="Simpan Penugasan"
      mode="assign"
      values={values}
      errors={errors}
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