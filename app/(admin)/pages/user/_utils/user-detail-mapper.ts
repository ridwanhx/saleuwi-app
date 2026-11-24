import { USER_DETAIL_PLACEHOLDER as PLACEHOLDER } from "../_constants/user-detail-placeholder";
import type { RoleRow, UserDetail } from "../_types/user-detail";
import { formatDate } from "./user-formatters";

type Rt = {
  nomor?: number | null;
  rw?: { kode?: string | null; nama?: string | null } | null;
} | null;

export function formatWilayah(rt: Rt | undefined, fallback: string): string {
  const hasRt = rt?.nomor != null;
  const rwText = rt?.rw?.kode ? `RW ${rt.rw.kode}` : rt?.rw?.nama;
  if (!hasRt && !rwText) return fallback;

  const rtText = hasRt ? `RT ${String(rt?.nomor).padStart(2, "0")}` : "RT -";
  return rwText ? `${rtText} / ${rwText}` : rtText;
}

function toRoleRow(ur: UserDetail["userRoles"][number]): RoleRow {
  const scope =
    ur.role.levelScope === "SELF"
      ? "SELF (Mandiri)"
      : ur.rtId
        ? `RT (${ur.rtId.slice(0, 8)}...)`
        : ur.rwId
          ? `RW (${ur.rwId.slice(0, 8)}...)`
          : ur.role.levelScope;

  return {
    id: ur.id,
    roleName: ur.role.nama || ur.role.kode || "Peran",
    scope,
    period: `${formatDate(ur.berlakuMulai, "date", "Sekarang")} – ${formatDate(ur.berlakuSampai, "date", "Sekarang")}`,
    status: ur.isAktif ? "AKTIF" : "NONAKTIF",
  };
}

export function mapUserDetail(user: UserDetail) {
  const kk = user.warga?.kartuKeluarga;

  return {
    id: user.id,
    fullName: user.warga?.namaLengkap || PLACEHOLDER.fullName,
    email: user.email ?? "-",
    phone: user.noHp ?? "-",
    nik: user.nik ?? user.warga?.id ?? "-",
    noKk: kk?.noKk ?? PLACEHOLDER.noKk,
    wilayah: formatWilayah(kk?.rt, PLACEHOLDER.wilayah),
    accountStatus: user.status,
    memberSince: formatDate(
      user.createdAt,
      "monthYear",
      PLACEHOLDER.memberSince,
    ),
    lastLogin: user.lastLoginAt
      ? formatDate(user.lastLoginAt, "dateTime", PLACEHOLDER.lastLogin)
      : "Belum pernah login",
    roleRows:
      user.userRoles.length > 0
        ? user.userRoles.map(toRoleRow)
        : PLACEHOLDER.roleAssignments,
  };
}

export type UserDetailView = ReturnType<typeof mapUserDetail>;
