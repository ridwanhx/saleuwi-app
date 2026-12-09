import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { mapDbError, parseRw, RW_SELECT, type RwInput } from "../_lib";

export async function createRw(payload: RwInput, auditContext?: AuditContext) {
  const data = parseRw(payload) as RwInput;

  return mapDbError(
    prisma.$transaction(async (tx) => {
      const created = await tx.rw.create({
        data,
        select: RW_SELECT,
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? null,
        actorRole: auditContext?.actorRole ?? null,
        rwId: created.id,
        aksi: "RW_CREATED",
        entitas: "rw",
        entitasId: created.id,
        ringkasan: `Membuat wilayah ${created.kode} (${created.nama})`,
        dataBaru: { kode: created.kode, nama: created.nama },
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return created;
    }),
    { P2002: "RW_CODE_ALREADY_EXISTS" }
  );
}