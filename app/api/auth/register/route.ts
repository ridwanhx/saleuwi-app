import { NextResponse } from "next/server";
import { registerUser } from "@/services/auth.service";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validators/auth.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { errorResponse } from "../_lib/errors";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit({
      key: `auth:register:${ip}`,
      limit: 5,
      windowMs: 15 * 60 * 1000, // 5 request per 15 menit
    });
    if (!rate.allowed) {
      return rateLimitExceededResponse(rate);
    }

    const parsed = await parseJsonBody(req, registerSchema);
    if (!parsed.success) {
      return parsed.response;
    }

    const user = await registerUser({
      nik: parsed.data.nik,
      tanggalLahir: parsed.data.tanggalLahir,
      password: parsed.data.password,
      email: parsed.data.email ?? null,
      noHp: parsed.data.noHp ?? null,
    });

    return NextResponse.json(
      { status: true, message: "Akun berhasil dibuat, silakan login", data: user },
      { status: 201 }
    );
  } catch (error) {
    return errorResponse(error, "POST /api/auth/register", "Terjadi kesalahan saat registrasi");
  }
}