import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { mapDbError, optionalText, requiredId, RT_DB_ERRORS, RT_SELECT, rtNumber } from "../_lib";

export async function updateRt(
  id: string,
  payload: { rwId?: string; nomor?: number; nama?: string | null },
  auditContext?: AuditContext
) {
  const rtId = requiredId(id, "RT_ID_REQUIRED");
  const data = {
    ...(payload.rwId !== undefined ? { rwId: requiredId(payload.rwId, "RW_ID_REQUIRED") } : {}),
    ...(payload.nomor !== undefined ? { nomor: rtNumber(payload.nomor) } : {}),
    ...(payload.nama !== undefined ? { nama: optionalText(payload.nama, "INVALID_RT_NAME") } : {}),
  };

  return mapDbError(
    prisma.$transaction(async (tx) => {
      const existing = await tx.rt.findUnique({
        where: { id: rtId },
        select: { rwId: true, nomor: true, nama: true },
      });

      const updated = await tx.rt.update({
        where: { id: rtId },
        data,
        select: RT_SELECT,
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? null,
        actorRole: auditContext?.actorRole ?? null,
        rwId: updated.rwId,
        rtId: updated.id,
        aksi: "RT_UPDATED",
        entitas: "rt",
        entitasId: updated.id,
        ringkasan: `Memperbarui RT ${String(updated.nomor).padStart(2, "0")}`,
        dataLama: existing ?? undefined,
        dataBaru: data,
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return updated;
    }),
    { ...RT_DB_ERRORS, P2025: "RT_NOT_FOUND" }
  );
}