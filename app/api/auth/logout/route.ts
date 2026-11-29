import { NextResponse } from "next/server";
import { destroySession } from "@/lib/session";
import { errorResponse } from "../_lib/errors";

export async function POST() {
  try {
    await destroySession();

    return NextResponse.json({ status: true, message: "Logout berhasil" }, { status: 200 });
  } catch (error) {
    return errorResponse(error, "POST /api/auth/logout", "Terjadi kesalahan saat logout");
  }
}
