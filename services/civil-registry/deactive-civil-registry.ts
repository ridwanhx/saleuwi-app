import { StatusKk } from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { recordOutboxEvent } from "@/services/outbox.service";
import { normalizeDate, normalizeRequiredText, STATUS_WARGA_AKTIF } from "./_lib";

export async function deactivateKartuKeluarga(
  id: string,
  payload: { alasan: string; tanggal?: Date },
  auditContext?: AuditContext
) {
  const kkId = id.trim();
  if (!kkId) {
    throw new Error("KK_ID_REQUIRED");
  }

  const alasanNonaktif = normalizeRequiredText(payload.alasan, 500, "ALASAN_REQUIRED");
  const tanggal = normalizeDate(payload.tanggal ?? new Date(), "INVALID_TANGGAL");

  const existingKk = await prisma.kartuKeluarga.findFirst({
    where: { id: kkId, deletedAt: null },
    select: {
      id: true,
      status: true,
      rtId: true,
      rt: { select: { rwId: true } },
    },
  });

  if (!existingKk) {
    throw new Error("KK_NOT_FOUND");
  }

  if (existingKk.status === StatusKk.NONAKTIF) {
    throw new Error("KK_ALREADY_INACTIVE");
  }

  const activeMembers = await prisma.warga.count({
    where: { kkId, status: { in: STATUS_WARGA_AKTIF } },
  });
  if (activeMembers > 0) {
    throw new Error("KK_HAS_ACTIVE_MEMBERS");
  }

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.kartuKeluarga.update({
      where: { id: kkId },
      data: {
        status: StatusKk.NONAKTIF,
        dinonaktifkanPada: tanggal,
        alasanNonaktif,
      },
      select: {
        id: true,
        status: true,
        dinonaktifkanPada: true,
        alasanNonaktif: true,
      },
    });

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: existingKk.rt.rwId,
      rtId: existingKk.rtId,
      aksi: "KK_DEACTIVATED",
      entitas: "kartu_keluarga",
      entitasId: updated.id,
      ringkasan: "Menonaktifkan Kartu Keluarga",
      dataLama: {
        status: existingKk.status,
      },
      dataBaru: {
        status: updated.status,
        alasanNonaktif: updated.alasanNonaktif,
        dinonaktifkanPada: updated.dinonaktifkanPada?.toISOString() ?? null,
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    await recordOutboxEvent(tx, {
      eventType: "kk.deactivated",
      aggregateId: updated.id,
      rwId: existingKk.rt.rwId,
      rtId: existingKk.rtId,
      payload: {
        kkId: updated.id,
        reason: "MANUAL_DEACTIVATION",
        alasanNonaktif: updated.alasanNonaktif,
        effectiveDate: tanggal.toISOString(),
      },
    });

    return updated;
  });
}