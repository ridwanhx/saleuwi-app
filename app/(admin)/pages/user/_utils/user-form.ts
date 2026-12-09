import type { User, UserFormValues, UserPayload } from "../_types/user";
import { toUserStatus } from "./user-formatters";

export const EMPTY_USER_FORM: UserFormValues = {
  nik: "",
  email: "",
  noHp: "",
  status: "AKTIF",
  password: "",
};

export const IDENTITY_REQUIRED_MESSAGE =
  "Minimal salah satu dari NIK, Email, atau No. HP wajib diisi.";

export function toFormValues(user: User): UserFormValues {
  return {
    nik: user.nik ?? "",
    email: user.email ?? "",
    noHp: user.noHp ?? "",
    status: toUserStatus(user.status),
    password: "",
  };
}

export function toUserPayload(values: UserFormValues): UserPayload {
  const trimmedPassword = values.password.trim();
  return {
    nik: values.nik.trim() || null,
    email: values.email.trim() || null,
    noHp: values.noHp.trim() || null,
    status: values.status,
    ...(trimmedPassword ? { password: trimmedPassword } : "")
  };
}

export const hasIdentity = (payload: UserPayload) =>
  Boolean(payload.nik || payload.email || payload.noHp);
