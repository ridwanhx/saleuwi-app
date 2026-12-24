import { NextResponse } from "next/server";
import { z } from "zod";
import { ArahTransaksi } from "@/app/generated/prisma/enums";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { createTransactionCategory } from "@/services/finance/transaction-category/create-transaction-category";
import { financeErrorResponse } from "../_lib/errors";
import { retrieveKategoriTransaksi } from "@/services/finance/transaction-category/default-categories";

const createCategorySchema = z.object({
  rtId: z.string().uuid("Format rtId tidak valid"),
  nama: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(100),
  arah: z.nativeEnum(ArahTransaksi),
});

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

export async function POST(req: Request) {
  try {
    await requirePermission("kas:manage");

    const parsed = await parseJsonBody(req, createCategorySchema);
    if (!parsed.success) return parsed.response;

    const rt = await prisma.rt.findUnique({
      where: { id: parsed.data.rtId },
      select: { id: true, rwId: true },
    });
    if (!rt) throw new Error("RT_NOT_FOUND");

    await requirePermission("kas:manage", { rtId: rt.id, rwId: rt.rwId });

    const created = await createTransactionCategory(parsed.data);
    return NextResponse.json(
      { status: true, message: "Kategori berhasil ditambahkan", data: created },
      { status: 201 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "POST /api/finance/transaction-categories",
      "Gagal menambahkan kategori transaksi"
    );
  }
}