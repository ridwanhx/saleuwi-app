import { NextResponse } from "next/server";
import { StatusLaporan } from "@/app/generated/prisma/enums";
import { extractAuditContext } from "@/lib/audit-context";
import { getScopeFilters, requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { generateMonthlyReportSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { generateMonthlyReport } from "@/services/finance/report/generate-monthly-report";
import { retrieveMonthlyReports } from "@/services/finance/report/retrieve-monthly-reports";
import { financeErrorResponse } from "../_lib/errors";

export async function GET(req: Request) {
  try {
    const { user, matchedRoles } = await requirePermission("laporan_keuangan:read");
    const { searchParams } = new URL(req.url);

    const statusParam = searchParams.get("status");
    if (
      statusParam &&
      !Object.values(StatusLaporan).includes(statusParam as StatusLaporan)
    ) {
      return NextResponse.json(
        { status: false, message: "Nilai status laporan tidak valid" },
        { status: 400 }
      );
    }

    const isWargaOnly =
      user.roles.length > 0 && user.roles.every((r) => r.kode === "WARGA");

    let rtIdFilter = searchParams.get("rtId") || undefined;
    let scope = getScopeFilters(user, matchedRoles);

    if (isWargaOnly) {
      if (!user.kkId) throw new Error("FORBIDDEN");
      const kk = await prisma.kartuKeluarga.findUnique({
        where: { id: user.kkId },
        select: { rtId: true },
      });
      if (!kk) throw new Error("FORBIDDEN");
      rtIdFilter = kk.rtId;
      scope = { rwIds: [], rtIds: [kk.rtId], kkId: null };
    }

    const result = await retrieveMonthlyReports({
      scope,
      rtId: rtIdFilter,
      periode: searchParams.get("periode") || undefined,
      status: (statusParam as StatusLaporan) || undefined,
      publishedOnly: isWargaOnly,
      page: Number(searchParams.get("page")) || undefined,
      pageSize: Number(searchParams.get("pageSize")) || undefined,
    });

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil laporan keuangan bulanan",
        data: result.data,
        meta: { total: result.total, page: result.page, pageSize: result.pageSize },
      },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "GET /api/finance/reports",
      "Gagal mengambil laporan keuangan bulanan"
    );
  }
}

export async function POST(req: Request) {
  try {
    await requirePermission("laporan_keuangan:manage");

    const parsed = await parseJsonBody(req, generateMonthlyReportSchema);
    if (!parsed.success) return parsed.response;

    const rt = await prisma.rt.findUnique({
      where: { id: parsed.data.rtId },
      select: { id: true, rwId: true },
    });
    if (!rt) throw new Error("RT_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission(
      "laporan_keuangan:manage",
      { rtId: rt.id, rwId: rt.rwId }
    );

    const report = await generateMonthlyReport(
      { ...parsed.data, dihasilkanOleh: user.id },
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Draf laporan bulanan berhasil dibuat", data: report },
      { status: 201 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "POST /api/finance/reports",
      "Gagal membuat laporan keuangan bulanan"
    );
  }
}