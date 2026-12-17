import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/session";
import { retrieveAttachmentFile } from "@/services/attachment/retrieve-attachment";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: RouteContext) {
  try {
    const user = await requireSessionUser();
    const { id } = await params;
    const file = await retrieveAttachmentFile(id, user);

    return new NextResponse(new Uint8Array(file.buffer), {
      status: 200,
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": `inline; filename="${encodeURIComponent(file.namaAsli)}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHENTICATED") {
        return NextResponse.json({ status: false, message: "Silakan login terlebih dahulu" }, { status: 401 });
      }
      if (error.message === "FORBIDDEN") {
        return NextResponse.json({ status: false, message: "Anda tidak memiliki izin untuk mengakses berkas ini" }, { status: 403 });
      }
      if (error.message === "INVALID_ATTACHMENT_ID") {
        return NextResponse.json({ status: false, message: "ID berkas tidak valid" }, { status: 400 });
      }
      if (error.message === "ATTACHMENT_NOT_FOUND") {
        return NextResponse.json({ status: false, message: "Berkas tidak ditemukan" }, { status: 404 });
      }
    }
    console.error("Error GET /api/attachments/[id]:", error);
    return NextResponse.json({ status: false, message: "Gagal mengambil berkas" }, { status: 500 });
  }
}