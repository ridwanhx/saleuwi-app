import { LevelScope } from "@/app/generated/prisma/client";
import { LEVEL_SCOPE_LABELS } from "../_constants/user-role";
import { UserRoleItem } from "../_types/user-role";

export function formatDateId(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "-";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatLevelScope(scope: LevelScope): string {
  return LEVEL_SCOPE_LABELS[scope] ?? scope;
}

export function formatWilayahScope(item: Pick<UserRoleItem, "role" | "rw" | "rt">): string {
  if (item.role.levelScope === "SELF") {
    return "Akses Mandiri";
  }

  const rwText = item.rw ? `RW ${item.rw.kode}` : "-";
  if (item.role.levelScope === "RW") {
    return item.rt ? `${rwText} / RT ${item.rt.nomor}` : `${rwText} (Semua RT)`;
  }

  const rtText = item.rt ? `RT ${String(item.rt.nomor).padStart(2, "0")}` : "-";
  return `${rwText} • ${rtText}`;
}