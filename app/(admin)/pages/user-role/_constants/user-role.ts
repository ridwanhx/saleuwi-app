import type { LevelScope } from "@/app/generated/prisma/client";

export const USER_ROLE_PAGE_SIZE = 10;

export const USER_ROLE_ROUTES = {
  list: "/pages/user-role",
  detail: (id: string) => `/pages/user-role/detail/${id}`,
} as const;

export const LEVEL_SCOPE_LABELS: Record<LevelScope, string> = {
  GLOBAL: "Global (Semua Wilayah)",
  RW: "RW",
  RT: "RT",
  SELF: "Pribadi",
};

export const STATUS_PENUGASAN_FILTER = [
  { value: "ALL", label: "Semua status" },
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
