import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { mapDbError, optionalText, requiredId, RT_DB_ERRORS, RT_SELECT, rtNumber } from "../_lib";

export async function createRt(
  payload: { rwId: string; nomor: number; nama?: string | null },
  auditContext?: AuditContext
) {
  const rwId = requiredId(payload.rwId, "RW_ID_REQUIRED");
  const nomor = rtNumber(payload.nomor);
  const nama = optionalText(payload.nama, "INVALID_RT_NAME");

  return mapDbError(
    prisma.$transaction(async (tx) => {
      const created = await tx.rt.create({
        data: { rwId, nomor, nama },
        select: RT_SELECT,
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? null,
        actorRole: auditContext?.actorRole ?? null,
        rwId: created.rwId,
        rtId: created.id,
        aksi: "RT_CREATED",
        entitas: "rt",
        entitasId: created.id,
        ringkasan: `Membuat RT ${String(created.nomor).padStart(2, "0")}`,
        dataBaru: { rwId: created.rwId, nomor: created.nomor, nama: created.nama },
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return created;
    }),
    RT_DB_ERRORS
  );
}