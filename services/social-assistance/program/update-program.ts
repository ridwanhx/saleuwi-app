import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import {
  mapDbError,
  normalizeOptionalText,
  normalizeRequiredText,
  normalizeUuid,
  PROGRAM_SELECT,
} from "../_lib";

export async function updateProgram(
  id: string,
  payload: {
    nama?: string;
    penyelenggara?: string | null;
    deskripsi?: string | null;
    isAktif?: boolean;
  },
  auditContext?: AuditContext
) {
  const programId = normalizeUuid(id, "INVALID_PROGRAM_ID");
  const data = {
    ...(payload.nama !== undefined
      ? { nama: normalizeRequiredText(payload.nama, 100, "INVALID_PROGRAM_NAME") }
      : {}),
    ...(payload.penyelenggara !== undefined
      ? { penyelenggara: normalizeOptionalText(payload.penyelenggara, 100, "INVALID_PROVIDER") }
      : {}),
    ...(payload.deskripsi !== undefined
      ? { deskripsi: normalizeOptionalText(payload.deskripsi, 1000, "INVALID_DESCRIPTION") }
      : {}),
    ...(payload.isAktif !== undefined ? { isAktif: payload.isAktif } : {}),
  };

  return mapDbError(
    prisma.$transaction(async (tx) => {
      const existing = await tx.programBansos.findUnique({
        where: { id: programId },
        select: { nama: true, penyelenggara: true, isAktif: true },
      });
      if (!existing) throw new Error("PROGRAM_NOT_FOUND");

      const updated = await tx.programBansos.update({
        where: { id: programId },
        data,
        select: PROGRAM_SELECT,
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? null,
        actorRole: auditContext?.actorRole ?? null,
        aksi: "SOCIAL_ASSISTANCE_PROGRAM_UPDATED",
        entitas: "program_bansos",
        entitasId: updated.id,
        ringkasan: `Memperbarui program bansos ${updated.nama ?? ""}`.trim(),
        dataLama: existing,
        dataBaru: data,
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return updated;
    }),
    { P2002: "PROGRAM_NAME_ALREADY_EXISTS", P2025: "PROGRAM_NOT_FOUND" }
  );
}