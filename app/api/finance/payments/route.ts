import { NextResponse } from "next/server";
import { MetodePembayaran, StatusPembayaran } from "@/app/generated/prisma/enums";
import { extractAuditContext } from "@/lib/audit-context";
import { getScopeFilters, hasPermission, requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { submitManualPaymentSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { retrievePayments } from "@/services/finance/payment/retrieve-payments";
import { submitManualPayment } from "@/services/finance/payment/submit-manual-payment";
import { financeErrorResponse } from "../_lib/errors";

export async function GET(req: Request) {
  try {
    const { user, matchedRoles } = await requirePermission("pembayaran:read");
    const scope = getScopeFilters(user, matchedRoles);
    const maskNoKk = !hasPermission(user, "residents:read_sensitive");

    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status");
    if (
      statusParam &&
      !Object.values(StatusPembayaran).includes(statusParam as StatusPembayaran)
    ) {
      return NextResponse.json(
        { status: false, message: "Nilai status pembayaran tidak valid" },
        { status: 400 }
      );
    }

    const metodeParam = searchParams.get("metode");
    if (
      metodeParam &&
      !Object.values(MetodePembayaran).includes(metodeParam as MetodePembayaran)
    ) {
      return NextResponse.json(
        { status: false, message: "Nilai metode pembayaran tidak valid" },
        { status: 400 }
      );
    }

    const periodeParam = searchParams.get("periode");
    if (periodeParam && !/^\d{4}-\d{2}$/.test(periodeParam)) {
      return NextResponse.json(
        { status: false, message: "Format periode harus YYYY-MM" },
        { status: 400 }
      );
    }

    const result = await retrievePayments({
      scope,
      rtId: searchParams.get("rtId") || undefined,
      kkId: searchParams.get("kkId") || undefined,
      status: (statusParam as StatusPembayaran) || undefined,
      metode: (metodeParam as MetodePembayaran) || undefined,
      periode: periodeParam || undefined,
      search: searchParams.get("search") || undefined,
      maskNoKk,
      page: Number(searchParams.get("page")) || undefined,
      pageSize: Number(searchParams.get("pageSize")) || undefined,
    });

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil data pembayaran",
        data: result.data,
        meta: { total: result.total, page: result.page, pageSize: result.pageSize },
      },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "GET /api/finance/payments",
      "Gagal mengambil data pembayaran"
    );
  }
}

export async function POST(req: Request) {
  try {
    await requirePermission("pembayaran:create");

    const parsed = await parseJsonBody(req, submitManualPaymentSchema);
    if (!parsed.success) return parsed.response;

    const kk = await prisma.kartuKeluarga.findFirst({
      where: { id: parsed.data.kkId, deletedAt: null },
      select: { id: true, rtId: true, rt: { select: { rwId: true } } },
    });
    if (!kk) throw new Error("KK_NOT_FOUND");

    // Scope SELF memastikan warga hanya dapat mengajukan pembayaran untuk KK miliknya sendiri
    const { user, matchedRoles } = await requirePermission("pembayaran:create", {
      kkId: kk.id,
      rtId: kk.rtId,
      rwId: kk.rt.rwId,
    });

    const created = await submitManualPayment(
      {
        ...parsed.data,
        diajukanOleh: user.id,
      },
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Bukti pembayaran berhasil dikirim", data: created },
      { status: 201 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "POST /api/finance/payments",
      "Gagal mengirim bukti pembayaran"
    );
  }
}