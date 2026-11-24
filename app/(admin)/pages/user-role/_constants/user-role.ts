import { LevelScope } from "@/app/generated/prisma/client";

export const USER_ROLE_PAGE_SIZE = 10;

export const LEVEL_SCOPE_LABELS: Record<LevelScope, string> = {
  RW: "Scope RW",
  RT: "Scope RT",
  SELF: "Mandiri (Self)",
};

export const STATUS_PENUGASAN_FILTER = [
  { value: "ALL", label: "Semua Status" },
  { value: "ACTIVE", label: "Aktif" },
  { value: "INACTIVE", label: "Dicabut / Nonaktif" },
] as const;

export const DEFAULT_USER_ROLE_FORM = {
  userId: "",
  roleId: "",
  rwId: "",
  rtId: "",
  berlakuMulai: new Date().toISOString().slice(0, 10),
  berlakuSampai: "",
  deactivatePreviousSameRole: false,
};