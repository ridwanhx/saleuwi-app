"use client";

import { useEffect, type FormEvent } from "react";
import {
  RoleOption,
  RtOption,
  RwOption,
  UpdateUserRolePayload,
  UserOption,
  UserRoleItem,
} from "../../_types/user-role";
import { useUserRoleForm } from "../../_hooks/use-user-role-form";
import { UserRoleFormModal } from "./user-role-form-modal";

interface EditUserRoleModalProps {
  open: boolean;
  item: UserRoleItem | null;
  submitting?: boolean;
  users?: UserOption[];
  roles?: RoleOption[];
  rws?: RwOption[];
  rts?: RtOption[];
  onSubmit: (id: string, payload: UpdateUserRolePayload) => Promise<unknown>;
  onClose: () => void;
}

export function EditUserRoleModal({
  open,
  item,
  submitting = false,
  users = [],
  roles = [],
  rws = [],
  rts = [],
  onSubmit,
  onClose,
}: EditUserRoleModalProps) {
  const { values, errors, setField, resetFromItem, validate } = useUserRoleForm();

  useEffect(() => {
    if (open) {
      resetFromItem(item);
    }
  }, [open, item, resetFromItem]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!item) return;
    if (!validate(item.role.levelScope)) return;

    await onSubmit(item.id, {
      rwId: values.rwId.trim() || null,
      rtId: values.rtId.trim() || null,
      berlakuMulai: values.berlakuMulai || undefined,
      berlakuSampai: values.berlakuSampai || null,
      isAktif: item.isAktif,
    });
    onClose();
  };

  return (
    <UserRoleFormModal
      open={open}
      title="Edit Penugasan Role"
      submitLabel="Simpan Perubahan"
      mode="edit"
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