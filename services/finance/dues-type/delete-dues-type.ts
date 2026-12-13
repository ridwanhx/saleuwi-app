import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { normalizeUuid } from "../_lib";

export async function softDeleteJenisIuran(
  id: string,
  auditContext?: AuditContext
) {
  const duesTypeId = normalizeUuid(id, "DUES_TYPE_ID_REQUIRED");

  const existing = await prisma.jenisIuran.findFirst({
    where: { id: duesTypeId, deletedAt: null },
    select: {
      id: true,
      rtId: true,
      kode: true,
      nama: true,
      rt: { select: { rwId: true } },
    },
  });
  if (!existing) throw new Error("DUES_TYPE_NOT_FOUND");

  const activeSubs = await prisma.langgananIuran.count({
    where: { jenisIuranId: duesTypeId, status: "AKTIF" },
  });
  if (activeSubs > 0) throw new Error("DUES_TYPE_HAS_ACTIVE_SUBSCRIPTIONS");

  return await prisma.$transaction(async (tx) => {
    const deleted = await tx.jenisIuran.update({
      where: { id: duesTypeId },
      data: { isAktif: false, deletedAt: new Date() },
      select: { id: true, deletedAt: true },
    });

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: existing.rt.rwId,
      rtId: existing.rtId,
      aksi: "DUES_TYPE_DELETED",
      entitas: "jenis_iuran",
      entitasId: deleted.id,
      ringkasan: `Menghapus jenis iuran ${existing.nama} (${existing.kode})`,
      dataLama: { kode: existing.kode, nama: existing.nama },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return deleted;
  });
}