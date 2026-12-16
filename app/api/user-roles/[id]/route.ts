import { NextResponse } from "next/server";
import { revokeUserRole } from "@/services/user-role/revoke-user-role";
import { updateUserRole } from "@/services/user-role/update-user-role";
import { ERROR_RESPONSE_MAP } from "../_lib";
import { LevelScope } from "@/app/generated/prisma/enums";
import { hasPermission, isSuperadmin, requirePermission } from "@/lib/authorize";
import { getUserTargetScopes } from "@/services/user/_lib";
import prisma from "@/lib/prisma";
import { extractAuditContext } from "@/lib/audit-context";

interface RouteContext {
  params: Promise<{ id: string }>;
}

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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const { user: actor, matchedRoles } = await requirePermission("roles:assign");
    const { id } = await context.params;
    await assertCanManageUserRole(actor, id);
    const body = await req.json();

    const nextRwId = body.rwId ? String(body.rwId).trim() : null;
    const nextRtId = body.rtId ? String(body.rtId).trim() : null;

    if (nextRwId && !UUID_REGEX.test(nextRwId)) throw new Error("INVALID_RW_ID");
    if (nextRtId && !UUID_REGEX.test(nextRtId)) throw new Error("INVALID_RT_ID");

    if (nextRtId) {
      const rt = await prisma.rt.findUnique({ where: { id: nextRtId }, select: { rwId: true } });
      if (!rt) throw new Error("RT_NOT_FOUND");
      await requirePermission("roles:assign", { rwId: rt.rwId, rtId: nextRtId });
    } else if (nextRwId) {
      await requirePermission("roles:assign", { rwId: nextRwId });
    }

    const updatedRole = await updateUserRole(
      id,
      {
        rwId: body.rwId !== undefined ? nextRwId : undefined,
        rtId: body.rtId !== undefined ? nextRtId : undefined,
        berlakuMulai: body.berlakuMulai,
        berlakuSampai: body.berlakuSampai,
        isAktif: typeof body.isAktif === "boolean" ? body.isAktif : undefined,
      },
      extractAuditContext(req, actor, matchedRoles)
    );

    return NextResponse.json(
      {
        status: true,
        message: "Penugasan role user berhasil diperbarui",
        data: updatedRole,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error PATCH /api/user-roles/[id]:", error);
    return mapServiceError(error, "Gagal memperbarui penugasan role user");
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  try {
    const { user: actor, matchedRoles } = await requirePermission("roles:assign");
    const { id } = await context.params;
    const existing = await assertCanManageUserRole(actor, id);
    const { searchParams } = new URL(req.url);
    const berlakuSampaiParam = searchParams.get("berlakuSampai")?.trim();

    if (existing.userId === actor.id && existing.role.kode === "KETUA_RW") {
      throw new Error("CANNOT_REVOKE_SELF");
    }

    let berlakuSampai: string | undefined;
    if (berlakuSampaiParam) {
      berlakuSampai = berlakuSampaiParam;
    } else {
      try {
        const body = await req.json();
        if (body?.berlakuSampai) {
          berlakuSampai = String(body.berlakuSampai);
        }
      } catch {
        // Body opsional pada DELETE
      }
    }

    const revokedRole = await revokeUserRole(
      id,
      { berlakuSampai },
      extractAuditContext(req, actor, matchedRoles)
    );

    return NextResponse.json(
      {
        status: true,
        message: "Role user berhasil dicabut",
        data: revokedRole,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error DELETE /api/user-roles/[id]:", error);
    return mapServiceError(error, "Gagal mencabut role user");
  }
}

// HELPER
async function assertCanManageUserRole(
  actor: Awaited<ReturnType<typeof requirePermission>>["user"],
  id: string
) {
  const cleanId = id.trim();
  if (!UUID_REGEX.test(cleanId)) throw new Error("INVALID_USER_ROLE_ID");

  const existing = await prisma.userRole.findUnique({
    where: { id: cleanId },
    select: {
      id: true,
      userId: true,
      rwId: true,
      rtId: true,
      rt: { select: { rwId: true } },
      role: { select: { kode: true, levelScope: true } },
    },
  });
  if (!existing) throw new Error("USER_ROLE_NOT_FOUND");

  const isTargetGlobal =
    existing.role.kode === "SUPERADMIN" || existing.role.levelScope === LevelScope.GLOBAL;

  if (isTargetGlobal && !isSuperadmin(actor)) {
    throw new Error("FORBIDDEN");
  }

  if (isSuperadmin(actor)) {
    return existing;
  }

  const targetRwId = existing.rwId ?? existing.rt?.rwId ?? null;
  if (targetRwId) {
    if (!hasPermission(actor, "roles:assign", { rwId: targetRwId, rtId: existing.rtId })) {
      throw new Error("FORBIDDEN");
    }
  } else {
    const userScopes = await getUserTargetScopes(existing.userId);
    if (!userScopes || !userScopes.some((s) => hasPermission(actor, "roles:assign", s))) {
      throw new Error("FORBIDDEN");
    }
  }
  return existing;
}