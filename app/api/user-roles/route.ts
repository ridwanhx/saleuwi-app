import { NextResponse } from "next/server";
import { assignUserRole } from "@/services/user-role/assign-user-role";
import { retrieveUserRoles } from "@/services/user-role/retrieve-user-role";

const ERROR_RESPONSE_MAP: Record<string, { status: number; message: string }> = {
  INVALID_USER_ID: { status: 400, message: "Format ID user tidak valid" },
  INVALID_ROLE_ID: { status: 400, message: "ID role tidak valid" },
  INVALID_RW_ID: { status: 400, message: "Format ID RW tidak valid" },
  INVALID_RT_ID: { status: 400, message: "Format ID RT tidak valid" },
  RW_ID_REQUIRED_FOR_RW_SCOPE: {
    status: 400,
    message: "RW wajib dipilih untuk role dengan scope RW",
  },
  RT_ID_REQUIRED_FOR_RT_SCOPE: {
    status: 400,
    message: "RT wajib dipilih untuk role dengan scope RT",
  },
  RT_DOES_NOT_BELONG_TO_RW: {
    status: 400,
    message: "RT yang dipilih tidak berada di bawah RW tersebut",
  },
  INVALID_BERLAKU_MULAI: {
    status: 400,
    message: "Format tanggal berlaku mulai tidak valid",
  },
  INVALID_BERLAKU_SAMPAI: {
    status: 400,
    message: "Format tanggal berlaku sampai tidak valid",
  },
  INVALID_DATE_RANGE: {
    status: 400,
    message: "Tanggal berlaku sampai tidak boleh lebih awal dari tanggal berlaku mulai",
  },
  USER_NOT_FOUND: { status: 404, message: "User tidak ditemukan" },
  ROLE_NOT_FOUND: { status: 404, message: "Role tidak ditemukan" },
  RW_NOT_FOUND: { status: 404, message: "Data RW tidak ditemukan" },
  RT_NOT_FOUND: { status: 404, message: "Data RT tidak ditemukan" },
  USER_NOT_ACTIVE: {
    status: 409,
    message: "Role hanya dapat diberikan kepada user dengan status AKTIF",
  },
  USER_ROLE_OVERLAP: {
    status: 409,
    message: "User sudah memiliki role aktif yang sama pada wilayah dan periode yang tumpang tindih",
  },
};

function mapServiceError(error: unknown, fallbackMessage: string) {
  if (error instanceof Error) {
    const mapped = ERROR_RESPONSE_MAP[error.message];
    if (mapped) {
      return NextResponse.json(
        { status: false, message: mapped.message },
        { status: mapped.status }
      );
    }
  }

  return NextResponse.json(
    { status: false, message: fallbackMessage },
    { status: 500 }
  );
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId")?.trim() ?? "";
    const onlyActive = searchParams.get("onlyActive") === "true";

    if (!userId) {
      return NextResponse.json(
        { status: false, message: "Parameter userId wajib diisi" },
        { status: 400 }
      );
    }

    const userRoles = await retrieveUserRoles(userId, { onlyActive });

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil data role user",
        data: userRoles,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error GET /api/user-roles:", error);
    return mapServiceError(error, "Terjadi kesalahan saat mengambil data role user");
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const userId = typeof body.userId === "string" ? body.userId.trim() : "";
    const roleId = Number(body.roleId);

    if (!userId) {
      return NextResponse.json(
        { status: false, message: "userId wajib diisi" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(roleId) || roleId <= 0) {
      return NextResponse.json(
        { status: false, message: "roleId wajib berupa angka bulat positif" },
        { status: 400 }
      );
    }

    const assignedRole = await assignUserRole({
      userId,
      roleId,
      rwId: body.rwId !== undefined ? (body.rwId ? String(body.rwId).trim() : null) : undefined,
      rtId: body.rtId !== undefined ? (body.rtId ? String(body.rtId).trim() : null) : undefined,
      berlakuMulai: body.berlakuMulai,
      berlakuSampai: body.berlakuSampai,
      deactivatePreviousSameRole: Boolean(body.deactivatePreviousSameRole),
    });

    return NextResponse.json(
      {
        status: true,
        message: "Role user berhasil ditetapkan",
        data: assignedRole,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error POST /api/user-roles:", error);
    return mapServiceError(error, "Gagal menetapkan role user");
  }
}