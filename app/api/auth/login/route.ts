import { NextResponse } from "next/server";
import { authenticateUser } from "@/services/auth.service";
import { createSession } from "@/lib/session";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators/auth.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { errorResponse } from "../_lib/errors";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit({
      key: `auth:login:${ip}`,
      limit: 10,
      windowMs: 60 * 1000, // 10 request per 1 menit
    });
    if (!rate.allowed) {
      return rateLimitExceededResponse(rate);
    }

    const parsed = await parseJsonBody(req, loginSchema);
    if (!parsed.success) {
      return parsed.response;
    }

    const user = await authenticateUser(parsed.data);
    await createSession(user.id);

    return NextResponse.json(
      { status: true, message: "Login berhasil", data: user },
      { status: 200 }
    );
  } catch (error) {
    return errorResponse(error, "POST /api/auth/login", "Terjadi kesalahan saat login");
  }
}