import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { fail, requiredId, RT_SELECT } from "../_lib";

export async function deleteRt(id: string, auditContext?: AuditContext) {
  const rtId = requiredId(id, "RT_ID_REQUIRED");

  const rt = await prisma.rt.findUnique({
    where: { id: rtId },
    select: { _count: { select: { kartuKeluarga: true, userRoles: true } } },
  });
  if (!rt) fail("RT_NOT_FOUND");
  if (rt._count.kartuKeluarga > 0) fail("RT_HAS_KK");
  if (rt._count.userRoles > 0) fail("RT_HAS_ROLE_ASSIGNMENTS");

  return prisma.$transaction(async (tx) => {
    const deleted = await tx.rt.delete({
      where: { id: rtId },
      select: RT_SELECT,
    });

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: deleted.rwId,
      rtId: null, // RT sudah dihapus
      aksi: "RT_DELETED",
      entitas: "rt",
      entitasId: deleted.id,
      ringkasan: `Menghapus RT ${String(deleted.nomor).padStart(2, "0")}`,
      dataLama: { rwId: deleted.rwId, nomor: deleted.nomor, nama: deleted.nama },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return deleted;
  });
}