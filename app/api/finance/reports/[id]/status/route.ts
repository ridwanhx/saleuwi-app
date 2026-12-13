import { NextResponse } from "next/server";
import { extractAuditContext } from "@/lib/audit-context";
import { requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { updateMonthlyReportStatusSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { updateMonthlyReportStatus } from "@/services/finance/report/publish-monthly-report";
import { financeErrorResponse } from "../../../_lib/errors";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("laporan_keuangan:manage");
    const { id } = await context.params;

    const report = await prisma.laporanKeuanganBulanan.findUnique({
      where: { id },
      select: { id: true, rtId: true, rt: { select: { rwId: true } } },
    });
    if (!report) throw new Error("REPORT_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission(
      "laporan_keuangan:manage",
      { rtId: report.rtId, rwId: report.rt.rwId }
    );

    const parsed = await parseJsonBody(req, updateMonthlyReportStatusSchema);
    if (!parsed.success) return parsed.response;

    const updated = await updateMonthlyReportStatus(
      id,
      {
        action: parsed.data.action,
        actorId: user.id,
        berkasId: parsed.data.berkasId,
      },
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      {
        status: true,
        message:
          parsed.data.action === "FINALIZE"
            ? "Laporan bulanan berhasil dikunci (FINAL)"
            : "Laporan bulanan berhasil dipublikasikan",
        data: updated,
      },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "PATCH /api/finance/reports/[id]/status",
      "Gagal memperbarui status laporan bulanan"
    );
  }
}