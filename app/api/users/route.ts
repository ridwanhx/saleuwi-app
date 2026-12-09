import { NextResponse } from "next/server";
import { StatusUser } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";
import { getScopeFilters, requirePermission } from "@/lib/authorize";
import { createUser } from "@/services/user/create-user";
import { retrieveUsers } from "@/services/user/retrieve-user";
import { userErrorResponse } from "./_lib/errors";
import bcrypt from "bcryptjs";

export async function GET(req: Request) {
  try {
    const { user, matchedRoles } = await requirePermission("users:read");
    const scope = getScopeFilters(user, matchedRoles);

    const { searchParams } = new URL(req.url);
    const includeDeleted = searchParams.get("includeDeleted") === "true";

    const users = await retrieveUsers({ includeDeleted, scope });

    return NextResponse.json(
      { status: true, message: "Berhasil mengambil data user", data: users },
      { status: 200 }
    );
  } catch (error) {
    return userErrorResponse(error, "GET /api/users", "Gagal mengambil data user");
  }
}

export async function POST(req: Request) {
  try {
    await requirePermission("users:manage");

    const body = await req.json();
    const wargaId = body.wargaId ? String(body.wargaId).trim() : null;

    if (wargaId) {
      const warga = await prisma.warga.findUnique({
        where: { id: wargaId },
        select: { kartuKeluarga: { select: { rtId: true, rt: { select: { rwId: true } } } } },
      });
      if (!warga) throw new Error("WARGA_NOT_FOUND");

      await requirePermission("users:manage", {
        rtId: warga.kartuKeluarga.rtId,
        rwId: warga.kartuKeluarga.rt.rwId,
      });
    }

    const rawPassword = typeof body.password === "string" ? body.password.trim() : "";
    if (rawPassword && rawPassword.length < 8) {
      return NextResponse.json(
        { status: false, message: "Password minimal 8 karakter" },
        { status: 400 }
      );
    }
    const passwordHash = rawPassword ? await bcrypt.hash(rawPassword, 12) : null;

    const status = Object.values(StatusUser).includes(body.status as StatusUser)
      ? (body.status as StatusUser)
      : undefined;

    const created = await createUser({
      nik: body.nik,
      email: body.email,
      noHp: body.noHp,
      wargaId,
      passwordHash,
      status,
    });

    return NextResponse.json(
      { status: true, message: "User berhasil dibuat", data: created },
      { status: 201 }
    );
  } catch (error) {
    return userErrorResponse(error, "POST /api/users", "Gagal membuat user");
  }
}