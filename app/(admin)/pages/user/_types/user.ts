import type { STATUS_FILTER_OPTIONS, USER_STATUSES } from "../_constants/user";

export type UserStatus = (typeof USER_STATUSES)[number];
export type StatusFilterId = (typeof STATUS_FILTER_OPTIONS)[number]["id"];

export type User = {
  id: string;
  nik: string | null;
  email: string | null;
  noHp: string | null;
  wargaId: string | null;
  status: UserStatus | string;
  lastLoginAt?: string | Date | null;
  createdAt?: string | Date | null;
};

/** Body request create/update ke /api/users. */
export type UserPayload = {
  nik: string | null;
  email: string | null;
  noHp: string | null;
  status: UserStatus;
  password?: string;
};

/** Nilai mentah form (string, belum di-trim). */
export type UserFormValues = {
  nik: string;
  email: string;
  noHp: string;
  status: UserStatus;
  password: string;
};

export type FeedbackBanner = {
  type: "success" | "error";
  text: string;
};
