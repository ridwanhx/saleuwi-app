import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { StatusUser } from "@/app/generated/prisma/client";
import { hasPermission, requirePermission } from "@/lib/authorize";
import { getUserTargetScopes } from "@/services/user/_lib";
import { softDeleteUser } from "@/services/user/delete-user";
import { retrieveUserById } from "@/services/user/retrieve-user-by-id";
import { updateUser } from "@/services/user/update-user";
import { userErrorResponse } from "../_lib/errors";
import bcrypt from "bcryptjs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(req: Request, context: RouteContext) {
  try {
    const { user: actor } = await requirePermission("users:read");
    const { id } = await context.params;
    const includeDeleted = new URL(req.url).searchParams.get("includeDeleted") === "true";

    const targetScopes = await getUserTargetScopes(id);
    if (!targetScopes) throw new Error("USER_NOT_FOUND");

    const allowed = targetScopes.some((s) => hasPermission(actor, "users:read", s));
    if (!allowed) throw new Error("FORBIDDEN");

    const user = await retrieveUserById(id, { includeDeleted });

    return NextResponse.json(
      { status: true, message: "Berhasil mengambil detail user", data: user },
      { status: 200 }
    );
  } catch (error) {
    return userErrorResponse(error, "GET /api/users/[id]", "Gagal mengambil detail user");
  }
}

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const { user: actor } = await requirePermission("users:manage");
    const { id } = await context.params;

    const targetScopes = await getUserTargetScopes(id);
    if (!targetScopes) throw new Error("USER_NOT_FOUND");

    const allowed = targetScopes.some((s) => hasPermission(actor, "users:manage", s));
    if (!allowed) throw new Error("FORBIDDEN");

    const body = await req.json();
    const hasOwn = (k: string) => Object.prototype.hasOwnProperty.call(body, k);

    // Jika wargaId diubah ke warga baru, pastikan warga baru juga masuk scope RW actor
    if (hasOwn("wargaId") && body.wargaId) {
      const warga = await prisma.warga.findUnique({
        where: { id: String(body.wargaId).trim() },
        select: { kartuKeluarga: { select: { rtId: true, rt: { select: { rwId: true } } } } },
      });
      if (!warga) throw new Error("WARGA_NOT_FOUND");

      await requirePermission("users:manage", {
        rtId: warga.kartuKeluarga.rtId,
        rwId: warga.kartuKeluarga.rt.rwId,
      });
    }

    const payload: Record<string, unknown> = {};
    if (hasOwn("nik")) payload.nik = body.nik;
    if (hasOwn("email")) payload.email = body.email;
    if (hasOwn("noHp")) payload.noHp = body.noHp;
    if (hasOwn("wargaId")) payload.wargaId = body.wargaId;
    if (hasOwn("status") && Object.values(StatusUser).includes(body.status as StatusUser)) {
      payload.status = body.status;
    }

    if (hasOwn("password")) {
      const rawPassword = typeof body.password === "string" ? body.password.trim() : "";
      if (rawPassword) {
        if (rawPassword.length < 8) {
          return NextResponse.json(
            { status: false, message: "Password minimal 8 karakter" },
            { status: 400 }
          );
        }
        payload.passwordHash = await bcrypt.hash(rawPassword, 12);
      }
    }

    const updated = await updateUser(id, payload);

    return NextResponse.json(
      { status: true, message: "User berhasil diperbarui", data: updated },
      { status: 200 }
    );
  } catch (error) {
    return userErrorResponse(error, "PATCH /api/users/[id]", "Gagal memperbarui user");
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const { user: actor } = await requirePermission("users:manage");
    const { id } = await context.params;

    if (id.trim() === actor.id) throw new Error("CANNOT_DELETE_SELF");

    const targetScopes = await getUserTargetScopes(id);
    if (!targetScopes) throw new Error("USER_NOT_FOUND");

    const allowed = targetScopes.some((s) => hasPermission(actor, "users:manage", s));
    if (!allowed) throw new Error("FORBIDDEN");

    const deletedUser = await softDeleteUser(id);

    return NextResponse.json(
      { status: true, message: "User berhasil dihapus (soft delete)", data: deletedUser },
      { status: 200 }
    );
  } catch (error) {
    return userErrorResponse(error, "DELETE /api/users/[id]", "Gagal menghapus user");
  }
}