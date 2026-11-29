import { NextResponse } from "next/server";
import { authenticateUser } from "@/services/auth.service";
import { createSession } from "@/lib/session";
import { errorResponse } from "../_lib/errors";

// Body: { identifier, password } — identifier boleh NIK, email, atau no. HP
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const user = await authenticateUser({
      identifier: String(body.identifier ?? ""),
      password: String(body.password ?? ""),
    });
    await createSession(user.id);

    return NextResponse.json(
      { status: true, message: "Login berhasil", data: user },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(error, "POST /api/auth/login", "Terjadi kesalahan saat login");
  }
}
