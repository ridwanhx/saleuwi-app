import { NextResponse } from "next/server";
import { retrieveReferences } from "@/services/reference.service";

export async function GET() {
  try {
    const data = await retrieveReferences();

    return NextResponse.json(
      { status: true, message: "Berhasil mengambil data referensi", data },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error GET /api/reference:", error);
    return NextResponse.json(
      { status: false, message: "Terjadi kesalahan saat mengambil data referensi" },
      { status: 500 }
    );
  }
}
