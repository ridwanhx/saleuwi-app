import { NextResponse } from "next/server";
import { retrieveUserRoleOptions } from "@/services/user-role/retrieve-user-role-options";
import { getScopeFilters, requirePermission } from "@/lib/authorize";

export async function GET() {
  try {
    const { user, matchedRoles } = await requirePermission("users:read");
    const scope = getScopeFilters(user, matchedRoles);
    const options = await retrieveUserRoleOptions(scope);

    return NextResponse.json(
      { status: true, message: "Berhasil mengambil opsi penugasan role", data: options },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      return NextResponse.json({ status: false, message: "Sesi tidak valid" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ status: false, message: "Akses ditolak" }, { status: 403 });
    }
    return NextResponse.json({ status: false, message: "Gagal mengambil opsi role" }, { status: 500 });
  }
}