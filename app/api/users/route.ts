import { NextResponse } from "next/server";
import { createUser } from "@/services/user/create-user";
import { StatusUser } from "@/app/generated/prisma/client";
import { retrieveUsers } from "@/services/user/retrieve-user";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const includeDeleted = searchParams.get("includeDeleted") === "true";
    const users = await retrieveUsers({ includeDeleted });

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil data user",
        data: users,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error GET /api/users:", error);

    return NextResponse.json(
      {
        status: false,
        message:
      error instanceof Error
        ? error.message
        : "Terjadi kesalahan saat mengambil data user",
        data: [],
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const nik = body.nik ? String(body.nik).trim() : null;
    const email = body.email ? String(body.email).trim() : null;
    const noHp = body.noHp ? String(body.noHp).trim() : null;
    const wargaId = body.wargaId ? String(body.wargaId).trim() : null;
    const passwordHash = body.passwordHash ? String(body.passwordHash) : null;

    // Validasi nilai enum status jika dikirim dari client
    const validStatuses = Object.values(StatusUser);
    const status =
      body.status && validStatuses.includes(body.status)
        ? (body.status as StatusUser)
        : undefined;

    // Minimal satu identitas (NIK, Email, atau No. HP) wajib diisi
    if (!nik && !email && !noHp) {
      return NextResponse.json(
        {
          status: false,
          message: "Minimal salah satu dari NIK, Email, atau No. HP wajib diisi",
        },
        { status: 400 }
      );
    }

    const newUser = await createUser({
      nik,
      email,
      noHp,
      passwordHash,
      wargaId,
      status,
    });

    return NextResponse.json(
      {
        status: true,
        message: "User berhasil ditambahkan",
        data: newUser,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof Error) {
      switch (error.message) {
        case "IDENTIFIER_REQUIRED":
          return NextResponse.json(
            {
              status: false,
              message: "Minimal salah satu dari NIK, Email, atau No. HP wajib diisi",
            },
            { status: 400 }
          );
        case "INVALID_PHONE_FORMAT":
          return NextResponse.json(
            {
              status: false,
              message: "Format No. HP tidak valid (gunakan format Indonesia atau E.164, mis. 0812... atau +62812...)",
            },
            { status: 400 }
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
            { status: false, message: "Data warga ini sudah terhubung dengan akun lain" },
            { status: 409 }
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
            {
              status: false,
              message: "Format Email tidak valid",
            },
            { status: 400 }
          );
        case "INVALID_WARGA_ID":
          return NextResponse.json(
            {
              status: false,
              message: "Format ID warga tidak valid",
            },
            { status: 400 }
          );
        case "WARGA_NOT_FOUND":
          return NextResponse.json(
            {
              status: false,
              message: "Data warga tidak ditemukan",
            },
            { status: 404 }
          );
      }
    }

    console.error("Error POST /api/users:", error);
    return NextResponse.json(
      { status: false, message: "Gagal membuat user" },
      { status: 500 }
    );
  }
}
