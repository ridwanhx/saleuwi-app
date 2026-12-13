import { Prisma } from "@/app/generated/prisma/client";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import {
  mapDbError,
  normalizeDuesCode,
  normalizeRequiredText,
  normalizeUuid,
} from "../_lib";

export async function updateJenisIuran(
  id: string,
  payload: {
    kode?: string;
    nama?: string;
    isAktif?: boolean;
  },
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
      isAktif: true,
      rt: { select: { rwId: true } },
    },
  });
  if (!existing) throw new Error("DUES_TYPE_NOT_FOUND");

  const data: Prisma.JenisIuranUpdateInput = {};
  if (payload.kode !== undefined) data.kode = normalizeDuesCode(payload.kode);
  if (payload.nama !== undefined) {
    data.nama = normalizeRequiredText(payload.nama, 100, "INVALID_DUES_NAME");
  }
  if (payload.isAktif !== undefined) data.isAktif = payload.isAktif;

  return await mapDbError(
    prisma.$transaction(async (tx) => {
      const updated = await tx.jenisIuran.update({
        where: { id: duesTypeId },
        data,
        select: {
          id: true,
          rtId: true,
          kode: true,
          nama: true,
          isAktif: true,
          updatedAt: true,
        },
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? null,
        actorRole: auditContext?.actorRole ?? null,
        rwId: existing.rt.rwId,
        rtId: existing.rtId,
        aksi: "DUES_TYPE_UPDATED",
        entitas: "jenis_iuran",
        entitasId: updated.id,
        ringkasan: `Memperbarui jenis iuran ${updated.nama}`,
        dataLama: {
          kode: existing.kode,
          nama: existing.nama,
          isAktif: existing.isAktif,
        },
        dataBaru: {
          kode: updated.kode,
          nama: updated.nama,
          isAktif: updated.isAktif,
        },
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return updated;
    }),
    { P2002: "DUES_CODE_ALREADY_EXISTS" }
  );
}