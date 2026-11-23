import { retrieveUserById, softDeleteUser } from "@/services/user.service";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>
}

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
        message:
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat mengambil detail user",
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