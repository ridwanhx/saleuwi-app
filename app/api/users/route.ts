import { NextResponse } from "next/server";
import { retrieveUsers } from "@/services/user.service";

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