import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import { createAttachment } from "@/services/attachment/create-attachment";
import { NextResponse } from "next/server";
import { ERROR_MAP } from "./_lib";

export async function POST(req: Request) {
  try {
    const { user, matchedRoles } = await requirePermission("attachments:upload");
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new Error("FILE_REQUIRED");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await createAttachment(
      {
        fileName: file.name,
        mimeType: file.type,
        buffer,
        uploadedBy: user.id,
      },
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Berkas berhasil diunggah", data: uploaded },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && ERROR_MAP[error.message]) {
      const mapped = ERROR_MAP[error.message];
      return NextResponse.json({ status: false, message: mapped.message }, { status: mapped.status });
    }
    console.error("Error POST /api/attachments:", error);
    return NextResponse.json(
      { status: false, message: "Terjadi kesalahan saat mengunggah berkas" },
      { status: 500 }
    );
  }
}