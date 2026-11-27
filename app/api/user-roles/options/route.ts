import { NextResponse } from "next/server";
import { retrieveUserRoleOptions } from "@/services/user-role/retrieve-user-role-options";

export async function GET() {
  try {
    const data = await retrieveUserRoleOptions();
    return NextResponse.json({
      status: true,
      message: "Berhasil mengambil opsi penugasan role",
      data,
    });
  } catch (error) {
    console.error("Error GET /api/user-roles/options:", error);
    return NextResponse.json(
      { status: false, message: "Gagal mengambil opsi penugasan role" },
      { status: 500 }
    );
  }
}