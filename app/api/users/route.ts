import { NextResponse } from "next/server";
import { createUser, retrieveUsers } from "@/services/user.service";

export async function GET() {
    try {
        const users = await retrieveUsers();

        return NextResponse.json({
            status: true,
            message: "Berhasil mengambil data user",
            data: users,
        }, { status: 200 });
    } catch (error) {
        console.error("Error GET /api/users:", error);

        return NextResponse.json({
            status: false,
            message: "Terjadi kesalahan saat mengambil data user",
            data: [],
        }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const email = String(body.email ?? "").trim();
        const name = body.name ? String(body.name).trim() : null;

        if (!email) {
            return NextResponse.json(
                { status: false, message: "Field email wajib diisi" },
                { status: 400 }
            );
        }

        const newUser = await createUser({ name, email });

        return NextResponse.json(
            {
                status: true,
                message: "User berhasil ditambahkan",
                data: newUser,
            },
            { status: 201 }
        );
    } catch (error: unknown) {
        if (error instanceof Error && error.message === "EMAIL_ALREADY_EXISTS") {
            return NextResponse.json(
                { status: false, message: "Email sudah terdaftar" },
                { status: 409 },
            );
        }

        console.error("Error POST /api/users: ", error);
        return NextResponse.json(
            { status: false, message: "Gagal membuat user" },
            { status: 500 }
        );
    }
}