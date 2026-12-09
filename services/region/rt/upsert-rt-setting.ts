import type { Prisma } from "@/app/generated/prisma/client";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { mapDbError, requiredId, settingKey } from "../_lib";

export async function upsertRtSetting(
  payload: { rtId: string; kunci: string; nilai: Prisma.InputJsonValue },
  auditContext?: AuditContext
) {
  const rtId = requiredId(payload.rtId, "RT_ID_REQUIRED");
  const kunci = settingKey(payload.kunci);

  return mapDbError(
    prisma.$transaction(async (tx) => {
      const existing = await tx.rtSetting.findUnique({
        where: { rtId_kunci: { rtId, kunci } },
        select: { nilai: true },
      });

      const saved = await tx.rtSetting.upsert({
        where: { rtId_kunci: { rtId, kunci } },
        create: { rtId, kunci, nilai: payload.nilai },
        update: { nilai: payload.nilai },
        select: { rtId: true, kunci: true, nilai: true, createdAt: true, updatedAt: true },
      });

      const rt = await tx.rt.findUnique({
        where: { id: rtId },
        select: { rwId: true },
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? null,
        actorRole: auditContext?.actorRole ?? null,
        rwId: rt?.rwId ?? null,
        rtId,
        aksi: "RT_SETTING_UPSERTED",
        entitas: "rt_settings",
        entitasId: `${rtId}:${kunci}`,
        ringkasan: `Memperbarui pengaturan RT (${kunci})`,
        dataLama: existing ? { nilai: existing.nilai } : undefined,
        dataBaru: { kunci, nilai: payload.nilai },
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return saved;
    }),
    { P2003: "RT_NOT_FOUND" }
  );
}