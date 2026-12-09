import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { mapDbError, parseRw, requiredId, RW_SELECT, type RwInput } from "../_lib";

export async function updateRw(
  id: string,
  payload: Partial<RwInput>,
  auditContext?: AuditContext
) {
  const rwId = requiredId(id, "RW_ID_REQUIRED");
  const data = parseRw(payload);

  return mapDbError(
    prisma.$transaction(async (tx) => {
      const existing = await tx.rw.findUnique({
        where: { id: rwId },
        select: { kode: true, nama: true, kelurahan: true, kecamatan: true },
      });

      const updated = await tx.rw.update({
        where: { id: rwId },
        data,
        select: RW_SELECT,
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? null,
        actorRole: auditContext?.actorRole ?? null,
        rwId: updated.id,
        aksi: "RW_UPDATED",
        entitas: "rw",
        entitasId: updated.id,
        ringkasan: `Memperbarui wilayah ${updated.kode} (${updated.nama})`,
        dataLama: existing ?? undefined,
        dataBaru: data,
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return updated;
    }),
    { P2002: "RW_CODE_ALREADY_EXISTS", P2025: "RW_NOT_FOUND" }
  );
}