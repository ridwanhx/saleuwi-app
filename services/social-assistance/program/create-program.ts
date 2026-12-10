import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import {
  mapDbError,
  normalizeOptionalText,
  normalizeRequiredText,
  PROGRAM_SELECT,
} from "../_lib";

export async function createProgram(
  payload: {
    nama: string;
    penyelenggara?: string | null;
    deskripsi?: string | null;
    isAktif?: boolean;
  },
  auditContext?: AuditContext
) {
  const nama = normalizeRequiredText(payload.nama, 100, "INVALID_PROGRAM_NAME");
  const penyelenggara = normalizeOptionalText(payload.penyelenggara, 100, "INVALID_PROVIDER");
  const deskripsi = normalizeOptionalText(payload.deskripsi, 1000, "INVALID_DESCRIPTION");

  return mapDbError(
    prisma.$transaction(async (tx) => {
      const created = await tx.programBansos.create({
        data: { nama, penyelenggara, deskripsi, isAktif: payload.isAktif ?? true },
        select: PROGRAM_SELECT,
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? null,
        actorRole: auditContext?.actorRole ?? null,
        aksi: "SOCIAL_ASSISTANCE_PROGRAM_CREATED",
        entitas: "program_bansos",
        entitasId: created.id,
        ringkasan: `Menambahkan program bansos ${created.nama ?? ""}`.trim(),
        dataBaru: { nama: created.nama, penyelenggara: created.penyelenggara, isAktif: created.isAktif },
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return created;
    }),
    { P2002: "PROGRAM_NAME_ALREADY_EXISTS" }
  );
}