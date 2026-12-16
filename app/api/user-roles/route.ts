import { NextResponse } from "next/server";
import { assignUserRole } from "@/services/user-role/assign-user-role";
import { retrieveUserRoles } from "@/services/user-role/retrieve-user-role";
import { ERROR_RESPONSE_MAP } from "./_lib";
import { LevelScope } from "@/app/generated/prisma/enums";
import { getScopeFilters, hasPermission, isSuperadmin, requirePermission } from "@/lib/authorize";
import { getUserTargetScopes } from "@/services/user/_lib";
import prisma from "@/lib/prisma";
import { extractAuditContext } from "@/lib/audit-context";

function mapServiceError(error: unknown, fallbackMessage: string) {
  if (error instanceof Error) {
    const mapped = ERROR_RESPONSE_MAP[error.message];
    if (mapped) {
      return NextResponse.json(
        { status: false, message: mapped.message },
        { status: mapped.status }
      );
    }
  }

  return NextResponse.json(
    { status: false, message: fallbackMessage },
    { status: 500 }
  );
}

export async function GET(req: Request) {
  try {
    const { user: actor, matchedRoles } = await requirePermission("users:read");
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId")?.trim() ?? "";
    const onlyActive = searchParams.get("onlyActive") === "true";

    if (!userId) {
      return NextResponse.json(
        { status: false, message: "Parameter userId wajib diisi" },
        { status: 400 }
      );
    }

    const targetScopes = await getUserTargetScopes(userId);
    if (!targetScopes) {
      return NextResponse.json(
        { status: false, message: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    const isUnassignedUser = targetScopes.length === 0;
    const isRwActor = getScopeFilters(actor, matchedRoles).rwIds.length > 0;

    if (
      !(isUnassignedUser && isRwActor) &&
      !targetScopes.some((s) => hasPermission(actor, "users:read", s))
    ) {
      throw new Error("FORBIDDEN");
    }

    const userRoles = await retrieveUserRoles(userId, { onlyActive });

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil data role user",
        data: userRoles,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error GET /api/user-roles:", error);
    return mapServiceError(error, "Gagal mengambil data role user");
  }
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  try {
    const { user: actor, matchedRoles } = await requirePermission("roles:assign");

    const body = await req.json();
    const userId = typeof body.userId === "string" ? body.userId.trim() : "";
    const roleId = Number(body.roleId);
    const rwId = body.rwId ? String(body.rwId).trim() : null;
    const rtId = body.rtId ? String(body.rtId).trim() : null;

    const targetRole = await prisma.role.findUnique({
      where: { id: roleId },
      select: { id: true, kode: true, levelScope: true },
    });
    if (!targetRole) throw new Error("ROLE_NOT_FOUND");

    const isTargetGlobal =
      targetRole.kode === "SUPERADMIN" || targetRole.levelScope === LevelScope.GLOBAL;

    // Cegah privilege escalation: hanya SUPERADMIN yang boleh menugaskan role SUPERADMIN/GLOBAL
    if (isTargetGlobal && !isSuperadmin(actor)) {
      throw new Error("FORBIDDEN");
    }

    // Validasi scope wilayah target sebelum assignUserRole
    if (isTargetGlobal) {
      // Aktor sudah dipastikan SUPERADMIN
    } else if (rtId) {
      const rt = await prisma.rt.findUnique({ where: { id: rtId }, select: { rwId: true } });
      if (!rt) throw new Error("RT_NOT_FOUND");
      await requirePermission("roles:assign", { rwId: rt.rwId, rtId });
    } else if (rwId) {
      await requirePermission("roles:assign", { rwId });
    } else if (!isSuperadmin(actor)) {
      // Untuk role level SELF (WARGA) yang tidak mengirim rwId/rtId
      const targetScopes = await getUserTargetScopes(userId);
      if (!targetScopes || !targetScopes.some((s) => hasPermission(actor, "roles:assign", s))) {
        throw new Error("FORBIDDEN");
      }
    }

    if (!userId || !UUID_REGEX.test(userId)) throw new Error("INVALID_USER_ID");
    if (!Number.isInteger(roleId) || roleId <= 0) throw new Error("INVALID_ROLE_ID");
    if (rwId && !UUID_REGEX.test(rwId)) throw new Error("INVALID_RW_ID");
    if (rtId && !UUID_REGEX.test(rtId)) throw new Error("INVALID_RT_ID");

    // Validasi scope wilayah target sebelum assignUserRole
    if (rtId) {
      const rt = await prisma.rt.findUnique({ where: { id: rtId }, select: { rwId: true } });
      if (!rt) throw new Error("RT_NOT_FOUND");
      await requirePermission("roles:assign", { rwId: rt.rwId, rtId });
    } else if (rwId) {
      await requirePermission("roles:assign", { rwId });
    } else {
      // Untuk role level SELF (WARGA) yang tidak mengirim rwId/rtId
      const targetScopes = await getUserTargetScopes(userId);
      if (!targetScopes || !targetScopes.some((s) => hasPermission(actor, "roles:assign", s))) {
        throw new Error("FORBIDDEN");
      }
    }

    const assignedRole = await assignUserRole(
      {
        userId,
        roleId,
        rwId: body.rwId !== undefined ? rwId : undefined,
        rtId: body.rtId !== undefined ? rtId : undefined,
        berlakuMulai: body.berlakuMulai,
        berlakuSampai: body.berlakuSampai,
        deactivatePreviousSameRole: Boolean(body.deactivatePreviousSameRole),
      },
      extractAuditContext(req, actor, matchedRoles)
    );

    return NextResponse.json(
      {
        status: true,
        message: "Role user berhasil ditetapkan",
        data: assignedRole,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error POST /api/user-roles:", error);
    return mapServiceError(error, "Gagal menetapkan role user");
  }
}