"use client";

import { useEffect, type FormEvent } from "react";
import { useUserRoleForm } from "../../_hooks/use-user-role-form";
import type {
  RoleOption,
  RtOption,
  RwOption,
  UpdateUserRolePayload,
  UserOption,
  UserRoleItem,
} from "../../_types/user-role";
import { UserRoleFormModal } from "./user-role-form-modal";

type EditUserRoleModalProps = {
  open: boolean;
  item: UserRoleItem | null;
  submitting?: boolean;
  users?: UserOption[];
  roles?: RoleOption[];
  rws?: RwOption[];
  rts?: RtOption[];
  onSubmit: (id: string, payload: UpdateUserRolePayload) => Promise<unknown>;
  onClose: () => void;
};

export function EditUserRoleModal({
  open,
  item,
  submitting = false,
  users,
  roles,
  rws,
  rts,
  onSubmit,
  onClose,
}: EditUserRoleModalProps) {
  const form = useUserRoleForm();
  const { values, resetFromItem, setField, validate, setError } = form;

  useEffect(() => {
    if (open) resetFromItem(item);
  }, [open, item, resetFromItem]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!item) return;
    setError(null);
    if (!validate(item.role.levelScope)) return;

    try {
      await onSubmit(item.id, {
        rwId: values.rwId.trim() || null,
        rtId: values.rtId.trim() || null,
        berlakuMulai: values.berlakuMulai || undefined,
        berlakuSampai: values.berlakuSampai || null,
        isAktif: item.isAktif,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui penugasan role.");
    }
  };

  return (
    <UserRoleFormModal
      open={open}
      idPrefix="edit-user-role"
      title="Edit Penugasan Role"
      description="Perbarui scope wilayah dan masa berlaku penugasan role."
      labels={{ cancel: "Batal", submit: "Simpan Perubahan", submitting: "Menyimpan..." }}
      mode="edit"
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
