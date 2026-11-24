import type { User, UserFormValues, UserPayload } from "../_types/user";
import { toUserStatus } from "./user-formatters";

export const EMPTY_USER_FORM: UserFormValues = {
  nik: "",
  email: "",
  noHp: "",
  status: "AKTIF",
};

export const IDENTITY_REQUIRED_MESSAGE =
  "Minimal salah satu dari NIK, Email, atau No. HP wajib diisi.";

export function toFormValues(user: User): UserFormValues {
  return {
    nik: user.nik ?? "",
    email: user.email ?? "",
    noHp: user.noHp ?? "",
    status: toUserStatus(user.status),
  };
}

export function toUserPayload(values: UserFormValues): UserPayload {
  return {
    nik: values.nik.trim() || null,
    email: values.email.trim() || null,
    noHp: values.noHp.trim() || null,
    status: values.status,
  };
}

export const hasIdentity = (payload: UserPayload) =>
  Boolean(payload.nik || payload.email || payload.noHp);
