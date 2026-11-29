import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/session";
import { errorResponse } from "../_lib/errors";

export async function GET() {
  try {
    const user = await requireSessionUser();

    return NextResponse.json(
      { status: true, message: "Berhasil mengambil data sesi", data: user },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(error, "GET /api/auth/me", "Terjadi kesalahan saat mengambil data sesi");
  }
}
