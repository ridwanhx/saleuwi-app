import { StatusBansos } from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import {
  formatRecipient,
  mapDbError,
  normalizeDate,
  normalizeOptionalText,
  normalizeUuid,
  RECIPIENT_SELECT,
} from "../_lib";

export async function updateRecipient(
  id: string,
  payload: {
    periodeMulai?: Date | string;
    periodeSelesai?: Date | string | null;
    status?: StatusBansos;
    noReferensi?: string | null;
    berkasId?: string | null;
    catatan?: string | null;
  },
  auditContext?: AuditContext
) {
  const recipientId = normalizeUuid(id, "INVALID_RECIPIENT_ID");

  const existing = await prisma.penerimaBansos.findUnique({
    where: { id: recipientId },
    select: {
      id: true,
      periodeMulai: true,
      periodeSelesai: true,
      status: true,
      noReferensi: true,
      berkasId: true,
      catatan: true,
      programBansos: { select: { nama: true } },
      kartuKeluarga: { select: { rtId: true, rt: { select: { rwId: true } } } },
    },
  });
  if (!existing) throw new Error("RECIPIENT_NOT_FOUND");

  const periodeMulai =
    payload.periodeMulai !== undefined
      ? normalizeDate(payload.periodeMulai, "INVALID_PERIOD_START")
      : existing.periodeMulai;

  const periodeSelesai =
    payload.periodeSelesai === undefined
      ? existing.periodeSelesai
      : payload.periodeSelesai === null || payload.periodeSelesai === ""
        ? null
        : normalizeDate(payload.periodeSelesai, "INVALID_PERIOD_END");

  if (periodeSelesai && periodeSelesai < periodeMulai) {
    throw new Error("INVALID_PERIOD_RANGE");
  }

  const berkasId =
    payload.berkasId === undefined
      ? existing.berkasId
      : payload.berkasId
        ? normalizeUuid(payload.berkasId, "INVALID_ATTACHMENT_ID")
        : null;

  if (berkasId && berkasId !== existing.berkasId) {
    const berkas = await prisma.berkas.findUnique({
      where: { id: berkasId },
      select: { id: true },
    });
    if (!berkas) throw new Error("ATTACHMENT_NOT_FOUND");
  }

  const noReferensi =
    payload.noReferensi !== undefined
      ? normalizeOptionalText(payload.noReferensi, 60, "INVALID_REFERENCE_NO")
      : existing.noReferensi;

  const catatan =
    payload.catatan !== undefined
      ? normalizeOptionalText(payload.catatan, 1000, "INVALID_NOTES")
      : existing.catatan;

  const status = payload.status ?? existing.status;

  return mapDbError(
    prisma.$transaction(async (tx) => {
      const updated = await tx.penerimaBansos.update({
        where: { id: recipientId },
        data: { periodeMulai, periodeSelesai, status, noReferensi, berkasId, catatan },
        select: RECIPIENT_SELECT,
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? null,
        actorRole: auditContext?.actorRole ?? null,
        rwId: existing.kartuKeluarga.rt.rwId,
        rtId: existing.kartuKeluarga.rtId,
        aksi: "SOCIAL_ASSISTANCE_RECIPIENT_UPDATED",
        entitas: "penerima_bansos",
        entitasId: updated.id,
        ringkasan: `Memperbarui penerima bansos ${existing.programBansos.nama ?? ""}`.trim(),
        dataLama: {
          status: existing.status,
          periodeMulai: existing.periodeMulai.toISOString(),
          periodeSelesai: existing.periodeSelesai?.toISOString() ?? null,
          noReferensi: existing.noReferensi,
          berkasId: existing.berkasId,
        },
        dataBaru: {
          status: updated.status,
          periodeMulai: updated.periodeMulai.toISOString(),
          periodeSelesai: updated.periodeSelesai?.toISOString() ?? null,
          noReferensi: updated.noReferensi,
          berkasId: updated.berkasId,
        },
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return formatRecipient(updated, false);
    }),
    { P2002: "RECIPIENT_ALREADY_EXISTS", P2025: "RECIPIENT_NOT_FOUND" }
  );
}