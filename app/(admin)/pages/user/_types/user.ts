export type UserStatus = "AKTIF" | "NONAKTIF" | "TERKUNCI";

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

export const STATUS_FILTER_OPTIONS = [
  { id: "ALL", label: "Semua status" },
  { id: "AKTIF", label: "Aktif" },
  { id: "NONAKTIF", label: "Nonaktif" },
  { id: "TERKUNCI", label: "Terkunci" },
] as const;

export type StatusFilterId = (typeof STATUS_FILTER_OPTIONS)[number]["id"];

export type FeedbackBanner = {
  type: "success" | "error";
  text: string;
};