import { NextResponse } from "next/server";
import { registerUser } from "@/services/auth.service";
import { errorResponse } from "../_lib/errors";

// Registrasi / aktivasi akun warga. Body: { nik, tanggalLahir (yyyy-mm-dd), password, email?, noHp? }
// Tidak otomatis login: setelah berhasil, pengguna login lewat POST /api/auth/login.
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const user = await registerUser({
      nik: String(body.nik ?? ""),
      tanggalLahir: new Date(body.tanggalLahir),
      password: String(body.password ?? ""),
      email: body.email == null ? null : String(body.email),
      noHp: body.noHp == null ? null : String(body.noHp),
    });

    return NextResponse.json(
      { status: true, message: "Akun berhasil dibuat, silakan login", data: user },
      { status: 201 }
    );
  } catch (error) {
    return errorResponse(error, "POST /api/auth/register", "Terjadi kesalahan saat registrasi");
  }
}
