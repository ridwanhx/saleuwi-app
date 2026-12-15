export type RoleCode = "KETUA_RW" | "KETUA_RT" | "BENDAHARA" | "SEKRETARIS" | "WARGA";

export type PermissionCode =
  | "residents:read"
  | "residents:read_sensitive"
  | "residents:create"
  | "residents:update"
  | "residents:delete"
  | "residents:status"
  | "kk:read"
  | "kk:create"
  | "kk:update"
  | "kk:delete"
  | "regions:read"
  | "regions:manage"
  | "users:read"
  | "users:manage"
  | "roles:assign"
  | "bansos:read"
  | "bansos:manage"
  | "audit:read"
  | "attachments:upload"
  | "iuran:read"
  | "iuran:manage"
  | "tagihan:read"
  | "tagihan:manage"
  | "pembayaran:read"
  | "pembayaran:create"
  | "pembayaran:verify"
  | "kas:read"
  | "kas:manage"
  | "laporan_keuangan:read"
  | "laporan_keuangan:manage";

export const ROLE_PERMISSIONS: Record<RoleCode, readonly PermissionCode[]> = {
  KETUA_RW: [
    "residents:read",
    "residents:read_sensitive",
    "kk:read",
    "regions:read",
    "regions:manage",
    "users:read",
    "users:manage",
    "roles:assign",
    "bansos:read",
    "audit:read",
    "iuran:read",
    "tagihan:read",
    "kas:read",
    "laporan_keuangan:read",
  ],
  KETUA_RT: [
    "residents:read",
    "kk:read",
    "regions:read",
    "users:read",
    "bansos:read",
    "audit:read",
    "iuran:read",
    "tagihan:read",
    "kas:read",
    "laporan_keuangan:read",
  ],
  BENDAHARA: [
    "residents:read", // terbatas untuk kebutuhan tagihan
    "kk:read",
    "regions:read",
    "iuran:read",
    "iuran:manage", 
    "tagihan:read", 
    "tagihan:manage", 
    "pembayaran:read", 
    "pembayaran:verify", 
    "kas:read", 
    "kas:manage", 
    "laporan_keuangan:read", 
    "laporan_keuangan:manage",
  ],
  SEKRETARIS: [
    "residents:read",
    "residents:read_sensitive",
    "residents:create",
    "residents:update",
    "residents:delete",
    "residents:status",
    "kk:read",
    "kk:create",
    "kk:update",
    "kk:delete",
    "regions:read",
    "bansos:read",
    "bansos:manage",
    "attachments:upload",
  ],
  WARGA: [
    "residents:read", // hanya KK sendiri (LevelScope.SELF)
    "kk:read",
    "bansos:read",
    "tagihan:read", 
    "pembayaran:read", 
    "pembayaran:create", 
    "kas:read",
    "laporan_keuangan:read",
  ],
};