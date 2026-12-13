import { StatusLaporan } from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { normalizeUuid } from "../_lib";

export async function updateMonthlyReportStatus(
  id: string,
  payload: {
    action: "FINALIZE" | "PUBLISH";
    actorId: string;
    berkasId?: string | null;
  },
  auditContext?: AuditContext
) {
  const reportId = normalizeUuid(id, "REPORT_ID_REQUIRED");
  const actorId = normalizeUuid(payload.actorId, "USER_ID_REQUIRED");
  const berkasId = payload.berkasId
    ? normalizeUuid(payload.berkasId, "BERKAS_ID_REQUIRED")
    : undefined;

  if (berkasId) {
    const berkas = await prisma.berkas.findUnique({
      where: { id: berkasId },
      select: { id: true },
    });
    if (!berkas) throw new Error("BERKAS_NOT_FOUND");
  }

  const existing = await prisma.laporanKeuanganBulanan.findUnique({
    where: { id: reportId },
    select: {
      id: true,
      rtId: true,
      periode: true,
      status: true,
      rt: { select: { rwId: true } },
    },
  });
  if (!existing) throw new Error("REPORT_NOT_FOUND");

  if (payload.action === "FINALIZE") {
    if (existing.status !== StatusLaporan.DRAFT) {
      throw new Error("REPORT_ALREADY_FINALIZED");
    }
  } else {
    if (existing.status === StatusLaporan.DIPUBLIKASIKAN) {
      throw new Error("REPORT_ALREADY_PUBLISHED");
    }
  }

  const nextStatus =
    payload.action === "FINALIZE"
      ? StatusLaporan.FINAL
      : StatusLaporan.DIPUBLIKASIKAN;

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.laporanKeuanganBulanan.update({
      where: { id: reportId },
      data: {
        status: nextStatus,
        ...(nextStatus === StatusLaporan.DIPUBLIKASIKAN
          ? { dipublikasikanPada: new Date() }
          : {}),
        ...(berkasId ? { berkasId } : {}),
      },
      select: {
        id: true,
        rtId: true,
        periode: true,
        status: true,
        dipublikasikanPada: true,
        berkasId: true,
      },
    });

    await recordAuditLog(tx, {
      actorId,
      actorRole: auditContext?.actorRole ?? null,
      rwId: existing.rt.rwId,
      rtId: existing.rtId,
      aksi:
        payload.action === "FINALIZE"
          ? "MONTHLY_REPORT_FINALIZED"
          : "MONTHLY_REPORT_PUBLISHED",
      entitas: "laporan_keuangan_bulanan",
      entitasId: updated.id,
      ringkasan:
        payload.action === "FINALIZE"
          ? "Mengunci laporan keuangan bulanan (FINAL)"
          : "Mempublikasikan laporan keuangan bulanan ke warga",
      dataLama: { status: existing.status },
      dataBaru: { status: updated.status },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return updated;
  });
}