import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/authorize";
import { retrieveKategoriTransaksi } from "@/services/finance/transaction-category/default-categories";
import { financeErrorResponse } from "../_lib/errors";

export async function GET(req: Request) {
  try {
    await requirePermission("kas:read");
    const { searchParams } = new URL(req.url);
    const rtId = searchParams.get("rtId") || undefined;

    const categories = await retrieveKategoriTransaksi(rtId);
    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil kategori transaksi",
        data: categories,
      },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "GET /api/finance/transaction-categories",
      "Gagal mengambil kategori transaksi"
    );
  }
}