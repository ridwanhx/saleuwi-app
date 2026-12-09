import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { fail, requiredId } from "../_lib";

export async function deleteRw(id: string, auditContext?: AuditContext) {
  const rwId = requiredId(id, "RW_ID_REQUIRED");

  const rw = await prisma.rw.findUnique({
    where: { id: rwId },
    select: { _count: { select: { rt: true, userRoles: true } } },
  });
  if (!rw) fail("RW_NOT_FOUND");
  if (rw._count.rt > 0) fail("RW_HAS_RT");
  if (rw._count.userRoles > 0) fail("RW_HAS_ROLE_ASSIGNMENTS");

  return prisma.$transaction(async (tx) => {
    const deleted = await tx.rw.delete({
      where: { id: rwId },
      select: { id: true, kode: true, nama: true },
    });

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: null, // RW sudah dihapus
      aksi: "RW_DELETED",
      entitas: "rw",
      entitasId: deleted.id,
      ringkasan: `Menghapus wilayah ${deleted.kode} (${deleted.nama})`,
      dataLama: { kode: deleted.kode, nama: deleted.nama },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return deleted;
  });
}