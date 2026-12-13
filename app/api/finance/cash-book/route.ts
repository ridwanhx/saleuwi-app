import { NextResponse } from "next/server";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { createCashTransactionSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { createCashTransaction } from "@/services/finance/ledger/create-cash-transaction";
import { retrieveCashBook } from "@/services/finance/ledger/retrieve-cash-book";
import { financeErrorResponse } from "../_lib/errors";

export async function GET(req: Request) {
  try {
    const { user } = await requirePermission("kas:read");
    const { searchParams } = new URL(req.url);

    const rtId = searchParams.get("rtId")?.trim() ?? "";
    const startDate = searchParams.get("startDate")?.trim() ?? "";
    const endDate = searchParams.get("endDate")?.trim() ?? "";

    if (!rtId) throw new Error("RT_ID_REQUIRED");
    if (!startDate) throw new Error("INVALID_START_DATE");
    if (!endDate) throw new Error("INVALID_END_DATE");

    const rt = await prisma.rt.findUnique({
      where: { id: rtId },
      select: { id: true, rwId: true },
    });
    if (!rt) throw new Error("RT_NOT_FOUND");

    // Untuk pengurus (RW/RT/Bendahara) dicek scope wilayah; untuk warga, pastikan RT sama dengan KK-nya
    const isWargaOnly =
      user.roles.length > 0 && user.roles.every((r) => r.kode === "WARGA");

    if (isWargaOnly) {
      if (!user.kkId) throw new Error("FORBIDDEN");
      const kk = await prisma.kartuKeluarga.findUnique({
        where: { id: user.kkId },
        select: { rtId: true },
      });
      if (!kk || kk.rtId !== rt.id) throw new Error("FORBIDDEN");
    } else {
      await requirePermission("kas:read", { rtId: rt.id, rwId: rt.rwId });
    }

    const result = await retrieveCashBook({ rtId: rt.id, startDate, endDate });
    return NextResponse.json(
      { status: true, message: "Berhasil mengambil buku kas", data: result },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "GET /api/finance/cash-book",
      "Gagal mengambil buku kas"
    );
  }
}

export async function POST(req: Request) {
  try {
    await requirePermission("kas:manage");

    const parsed = await parseJsonBody(req, createCashTransactionSchema);
    if (!parsed.success) return parsed.response;

    const rt = await prisma.rt.findUnique({
      where: { id: parsed.data.rtId },
      select: { id: true, rwId: true },
    });
    if (!rt) throw new Error("RT_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("kas:manage", {
      rtId: rt.id,
      rwId: rt.rwId,
    });

    const created = await createCashTransaction(
      { ...parsed.data, dicatatOleh: user.id },
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Transaksi kas berhasil dicatat", data: created },
      { status: 201 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "POST /api/finance/cash-book",
      "Gagal mencatat transaksi kas"
    );
  }
}