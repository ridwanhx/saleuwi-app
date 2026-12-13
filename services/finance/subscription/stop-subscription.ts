import { AlasanBerhentiLangganan, StatusLangganan } from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { normalizeDate, normalizeUuid } from "../_lib";

export async function stopLanggananIuran(
  id: string,
  payload?: {
    tanggalBerhenti?: Date | string;
    alasan?: AlasanBerhentiLangganan;
  },
  auditContext?: AuditContext
) {
  const subId = normalizeUuid(id, "SUBSCRIPTION_ID_REQUIRED");
  const tanggalBerhenti = normalizeDate(
    payload?.tanggalBerhenti ?? new Date(),
    "INVALID_TANGGAL_BERHENTI"
  );
  const alasan = payload?.alasan ?? AlasanBerhentiLangganan.MANUAL;

  const existing = await prisma.langgananIuran.findUnique({
    where: { id: subId },
    select: {
      id: true,
      kkId: true,
      status: true,
      kartuKeluarga: { select: { rtId: true, rt: { select: { rwId: true } } } },
    },
  });
  if (!existing) throw new Error("SUBSCRIPTION_NOT_FOUND");
  if (existing.status === StatusLangganan.BERHENTI) {
    throw new Error("SUBSCRIPTION_ALREADY_STOPPED");
  }

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.langgananIuran.update({
      where: { id: subId },
      data: {
        status: StatusLangganan.BERHENTI,
        tanggalBerhenti,
        alasanBerhenti: alasan,
      },
      select: {
        id: true,
        status: true,
        tanggalBerhenti: true,
        alasanBerhenti: true,
      },
    });

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: existing.kartuKeluarga.rt.rwId,
      rtId: existing.kartuKeluarga.rtId,
      aksi: "SUBSCRIPTION_STOPPED",
      entitas: "langganan_iuran",
      entitasId: updated.id,
      ringkasan: `Menghentikan langganan iuran (${alasan})`,
      dataLama: { status: existing.status },
      dataBaru: {
        status: updated.status,
        alasanBerhenti: updated.alasanBerhenti,
        tanggalBerhenti: updated.tanggalBerhenti?.toISOString() ?? null,
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return updated;
  });
}