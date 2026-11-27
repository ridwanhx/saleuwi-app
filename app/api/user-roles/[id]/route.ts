import { NextResponse } from "next/server";
import { revokeUserRole } from "@/services/user-role/revoke-user-role";
import { updateUserRole } from "@/services/user-role/update-user-role";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const ERROR_RESPONSE_MAP: Record<string, { status: number; message: string }> = {
  INVALID_USER_ROLE_ID: { status: 400, message: "Format ID penugasan role tidak valid" },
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
  USER_ROLE_NOT_FOUND: { status: 404, message: "Data penugasan role tidak ditemukan" },
  RW_NOT_FOUND: { status: 404, message: "Data RW tidak ditemukan" },
  RT_NOT_FOUND: { status: 404, message: "Data RT tidak ditemukan" },
  USER_ROLE_OVERLAP: {
    status: 409,
    message: "Penugasan role bertabrakan dengan periode role aktif yang sudah ada",
  },
  USER_ROLE_ALREADY_REVOKED: {
    status: 409,
    message: "Role ini sudah dicabut sebelumnya",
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

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const updatedRole = await updateUserRole(id, {
      rwId: body.rwId !== undefined ? (body.rwId ? String(body.rwId).trim() : null) : undefined,
      rtId: body.rtId !== undefined ? (body.rtId ? String(body.rtId).trim() : null) : undefined,
      berlakuMulai: body.berlakuMulai,
      berlakuSampai: body.berlakuSampai,
      isAktif: typeof body.isAktif === "boolean" ? body.isAktif : undefined,
    });

    return NextResponse.json(
      {
        status: true,
        message: "Penugasan role user berhasil diperbarui",
        data: updatedRole,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error PATCH /api/user-roles/[id]:", error);
    return mapServiceError(error, "Gagal memperbarui penugasan role user");
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(req.url);
    const berlakuSampaiParam = searchParams.get("berlakuSampai")?.trim();

    let berlakuSampai: string | undefined;
    if (berlakuSampaiParam) {
      berlakuSampai = berlakuSampaiParam;
    } else {
      try {
        const body = await req.json();
        if (body?.berlakuSampai) {
          berlakuSampai = String(body.berlakuSampai);
        }
      } catch {
        // Body opsional pada DELETE
      }
    }

    const revokedRole = await revokeUserRole(id, { berlakuSampai });

    return NextResponse.json(
      {
        status: true,
        message: "Role user berhasil dicabut",
        data: revokedRole,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error DELETE /api/user-roles/[id]:", error);
    return mapServiceError(error, "Gagal mencabut role user");
  }
}