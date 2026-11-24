import { updateUser } from "@/services/user/update-user";
import { StatusUser } from "@/app/generated/prisma/client";
import { NextResponse } from "next/server";
import { retrieveUserById } from "@/services/user/retrieve-user-by-id";
import { softDeleteUser } from "@/services/user/delete-user";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(req.url);
    const includeDeleted = searchParams.get("includeDeleted") === "true";
    const user = await retrieveUserById(id, { includeDeleted });

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil detail user",
        data: user,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    if (error instanceof Error) {
      switch (error.message) {
        case "USER_ID_REQUIRED":
          return NextResponse.json(
            {
              status: false,
              message: "ID user wajib diisi",
            },
            { status: 400 }
          );
        case "USER_NOT_FOUND":
          return NextResponse.json(
            {
              status: false,
              message: "Data user tidak ditemukan",
            },
            { status: 404 }
          );
      }
    }

    console.error("Error GET /api/users/[id]:", error);

    return NextResponse.json(
      {
        status: false,
        message: "Terjadi kesalahan saat mengambil detail user",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const validStatuses = Object.values(StatusUser);

    if (
      body.status !== undefined &&
      (!validStatuses.includes(body.status))
    ) {
      return NextResponse.json(
        {
          status: false,
          message: "Nilai status user tidak valid",
        },
        { status: 400 }
      );
    }

    let emailVerifiedAt: Date | null | undefined = undefined;
    if (body.emailVerifiedAt !== undefined) {
      if (body.emailVerifiedAt === null) {
        emailVerifiedAt = null;
      } else {
        const parsedDate = new Date(body.emailVerifiedAt);
        if (Number.isNaN(parsedDate.getTime())) {
          return NextResponse.json(
            {
              status: false,
              message: "Format emailVerifiedAt tidak valid",
            },
            { status: 400 }
          );
        }
        emailVerifiedAt = parsedDate;
      }
    }

    const updatedUser = await updateUser(id, {
      ...(body.nik !== undefined ? { nik: body.nik } : {}),
      ...(body.email !== undefined ? { email: body.email } : {}),
      ...(body.noHp !== undefined ? { noHp: body.noHp } : {}),
      ...(body.passwordHash !== undefined ? { passwordHash: body.passwordHash } : {}),
      ...(body.wargaId !== undefined ? { wargaId: body.wargaId } : {}),
      ...(body.status !== undefined ? { status: body.status as StatusUser } : {}),
      ...(emailVerifiedAt !== undefined ? { emailVerifiedAt } : {}),
    });

    return NextResponse.json(
      {
        status: true,
        message: "Data user berhasil diperbarui",
        data: updatedUser,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    if (error instanceof Error) {
      switch (error.message) {
        case "USER_ID_REQUIRED":
          return NextResponse.json(
            { status: false, message: "ID user wajib diisi" },
            { status: 400 }
          );
        case "USER_NOT_FOUND":
          return NextResponse.json(
            { status: false, message: "Data user tidak ditemukan" },
            { status: 404 }
          );
        case "IDENTIFIER_REQUIRED":
          return NextResponse.json(
            {
              status: false,
              message: "Minimal salah satu dari NIK, Email, atau No. HP wajib diisi",
            },
            { status: 400 }
          );
        case "INVALID_NIK_FORMAT":
          return NextResponse.json(
            {
              status: false,
              message: "Format NIK tidak valid (NIK harus terdiri dari 16 digit angka)",
            },
            { status: 400 }
          );
        case "INVALID_EMAIL_FORMAT":
          return NextResponse.json(
            { status: false, message: "Format Email tidak valid" },
            { status: 400 }
          );
        case "INVALID_PHONE_FORMAT":
          return NextResponse.json(
            {
              status: false,
              message:
                "Format No. HP tidak valid (gunakan format Indonesia atau E.164, mis. 0812... atau +62812...)",
            },
            { status: 400 }
          );
        case "INVALID_WARGA_ID":
          return NextResponse.json(
            { status: false, message: "Format ID warga tidak valid" },
            { status: 400 }
          );
        case "WARGA_NOT_FOUND":
          return NextResponse.json(
            { status: false, message: "Data warga tidak ditemukan" },
            { status: 404 }
          );
        case "NIK_ALREADY_EXISTS":
          return NextResponse.json(
            { status: false, message: "NIK sudah terdaftar" },
            { status: 409 }
          );
        case "EMAIL_ALREADY_EXISTS":
          return NextResponse.json(
            { status: false, message: "Email sudah terdaftar" },
            { status: 409 }
          );
        case "PHONE_ALREADY_EXISTS":
          return NextResponse.json(
            { status: false, message: "No. HP sudah terdaftar" },
            { status: 409 }
          );
        case "WARGA_ALREADY_HAS_ACCOUNT":
          return NextResponse.json(
            {
              status: false,
              message: "Data warga ini sudah terhubung dengan akun lain",
            },
            { status: 409 }
          );
      }
    }

    console.error("Error PATCH /api/users/[id]:", error);

    return NextResponse.json(
      {
        status: false,
        message: "Terjadi kesalahan saat memperbarui data user",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const deletedUser = await softDeleteUser(id);

    return NextResponse.json(
      {
        status: true,
        message: "User berhasil dihapus (soft delete)",
        data: deletedUser,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    if (error instanceof Error) {
      switch (error.message) {
        case "USER_ID_REQUIRED":
          return NextResponse.json(
            { status: false, message: "ID user wajib diisi" },
            { status: 400 }
          );
        case "USER_NOT_FOUND":
          return NextResponse.json(
            { status: false, message: "Data user tidak ditemukan" },
            { status: 404 }
          );
        case "USER_ALREADY_DELETED":
          return NextResponse.json(
            { status: false, message: "User sudah dihapus sebelumnya" },
            { status: 409 }
          );
      }
    }

    console.error("Error DELETE /api/users/[id]:", error);

    return NextResponse.json(
      {
        status: false,
        message: "Terjadi kesalahan saat menghapus user",
      },
      { status: 500 }
    );
  }
}