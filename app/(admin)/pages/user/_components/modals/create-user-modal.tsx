"use client";

import { useUserForm } from "../../_hooks/use-user-form";
import { userApi } from "../../_services/user-api";
import { UserFormModal } from "./user-form-modal";

type CreateUserModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export function CreateUserModal({ open, onClose, onSuccess }: CreateUserModalProps) {
  const form = useUserForm({
    failMessage: "Gagal membuat user",
    submit: userApi.create,
    resetOnSuccess: true,
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });

  return (
    <UserFormModal
      open={open}
      onClose={onClose}
      idPrefix="create-user"
      title="Create New User"
      description="Isi minimal salah satu identitas (NIK, Email, atau No. HP) untuk menambahkan user baru."
      labels={{ cancel: "Cancel", submit: "Save", submitting: "Saving..." }}
      form={form}
    />
  );
}
