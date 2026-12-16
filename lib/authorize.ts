import { LevelScope } from "@/app/generated/prisma/client";
import { requireSessionUser } from "@/lib/session";
import { ROLE_PERMISSIONS, type PermissionCode, type RoleCode } from "@/lib/rbac";

export type SessionUser = Awaited<ReturnType<typeof requireSessionUser>>;
export type SessionRole = SessionUser["roles"][number];

export type TargetScope = {
  rwId?: string | null;
  rtId?: string | null;
  kkId?: string | null;
  wargaId?: string | null;
};

function roleHasPermission(role: SessionRole, permission: PermissionCode): boolean {
  if (!role.kode) return false;
  const perms = ROLE_PERMISSIONS[role.kode as RoleCode];
  return perms ? perms.includes(permission) : false;
}

function roleMatchesScope(
  role: SessionRole,
  user: SessionUser,
  target: TargetScope
): boolean {
  if (role.levelScope === LevelScope.GLOBAL) {
    return true;
  }
  if (role.levelScope === LevelScope.RW) {
    // Cocok jika target rwId sama dengan rwId penugasan Ketua RW
    return !!target.rwId && role.rwId === target.rwId;
  }
  if (role.levelScope === LevelScope.RT) {
    return !!target.rtId && role.rtId === target.rtId;
  }
  if (role.levelScope === LevelScope.SELF) {
    if (target.kkId && user.kkId) return target.kkId === user.kkId;
    if (target.wargaId && user.wargaId) return target.wargaId === user.wargaId;
    return false;
  }
  return false;
}

/** Cek non-throwing untuk UI / Server Component */
export function hasPermission(
  user: SessionUser | null,
  permission: PermissionCode,
  target?: TargetScope
): boolean {
  if (!user) return false;
  const eligible = user.roles.filter((r) => roleHasPermission(r, permission));
  if (eligible.length === 0) return false;
  if (!target) return true;
  return eligible.some((r) => roleMatchesScope(r, user, target));
}

/** Wajib untuk API Route & Server Action: lempar 401 atau 403 */
export async function requirePermission(
  permission: PermissionCode,
  target?: TargetScope
) {
  const user = await requireSessionUser(); // lempar "UNAUTHENTICATED" (401)
  const matchedRoles = user.roles.filter((r) => roleHasPermission(r, permission));

  if (matchedRoles.length === 0) {
    throw new Error("FORBIDDEN");
  }

  if (target) {
    const scopedRoles = matchedRoles.filter((r) => roleMatchesScope(r, user, target));
    if (scopedRoles.length === 0) {
      throw new Error("FORBIDDEN");
    }
    return { user, matchedRoles: scopedRoles };
  }

  return { user, matchedRoles };
}

/** Filter Prisma untuk query list agar user tidak bisa mengintip wilayah lain */
export function getScopeFilters(user: SessionUser, matchedRoles: SessionRole[]) {
  const isGlobal = matchedRoles.some((r) => r.levelScope === LevelScope.GLOBAL);

  const rwIds = matchedRoles
    .filter((r) => r.levelScope === LevelScope.RW && r.rwId)
    .map((r) => r.rwId as string);
  const rtIds = matchedRoles
    .filter((r) => r.levelScope === LevelScope.RT && r.rtId)
    .map((r) => r.rtId as string);
  const selfOnly = matchedRoles.some((r) => r.levelScope === LevelScope.SELF);

  return {
    isGlobal,
    rwIds,
    rtIds,
    kkId: selfOnly ? user.kkId : null,
  };
}

export function isSuperadmin(user: SessionUser | null): boolean {
  if (!user) return false;
  return user.roles.some(
    (r) => r.kode === "SUPERADMIN" || r.levelScope === LevelScope.GLOBAL
  );
}