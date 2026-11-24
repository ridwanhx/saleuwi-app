"use client";

import { useEffect } from "react";
import { useUserForm } from "../../_hooks/use-user-form";
import { userApi } from "../../_services/user-api";
import type { User } from "../../_types/user";
import { toFormValues } from "../../_utils/user-form";
import { UserFormModal } from "./user-form-modal";

type EditUserModalProps = {
  open: boolean;
  user: User | null;
  onClose: () => void;
  onSuccess: (updatedUser: User) => void;
};

export function EditUserModal({ open, user, onClose, onSuccess }: EditUserModalProps) {
  const form = useUserForm({
    failMessage: "Gagal memperbarui data user.",
    submit: (payload) =>
      user ? userApi.update(user.id, payload) : Promise.resolve({ ok: false }),
    onSuccess: (data, payload) => {
      if (!user) return;
      onSuccess({
        ...user,
        ...data,
        nik: data?.nik ?? payload.nik,
        email: data?.email ?? payload.email,
        noHp: data?.noHp ?? payload.noHp,
        status: data?.status ?? payload.status,
      });
      onClose();
    },
  });

  const { reset } = form;
  useEffect(() => {
    if (open && user) reset(toFormValues(user));
  }, [open, user, reset]);

  return (
    <UserFormModal
      open={open}
      onClose={onClose}
      idPrefix="edit-user"
      title="Edit User"
      description="Perbarui identitas akun atau status user. Minimal satu identitas (NIK, Email, atau No. HP) harus terisi."
      labels={{ cancel: "Batal", submit: "Simpan Perubahan", submitting: "Menyimpan..." }}
      form={form}
    />
  );
}
