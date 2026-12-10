import { StatusBansos, StatusKk } from "@/app/generated/prisma/enums";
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

export async function createRecipient(
  payload: {
    programBansosId: string;
    kkId: string;
    periodeMulai: Date | string;
    periodeSelesai?: Date | string | null;
    status?: StatusBansos;
    noReferensi?: string | null;
    berkasId?: string | null;
    catatan?: string | null;
  },
  auditContext?: AuditContext
) {
  const programBansosId = normalizeUuid(payload.programBansosId, "INVALID_PROGRAM_ID");
  const kkId = normalizeUuid(payload.kkId, "INVALID_KK_ID");
  const periodeMulai = normalizeDate(payload.periodeMulai, "INVALID_PERIOD_START");
  const periodeSelesai = payload.periodeSelesai
    ? normalizeDate(payload.periodeSelesai, "INVALID_PERIOD_END")
    : null;

  if (periodeSelesai && periodeSelesai < periodeMulai) {
    throw new Error("INVALID_PERIOD_RANGE");
  }

  const noReferensi = normalizeOptionalText(payload.noReferensi, 60, "INVALID_REFERENCE_NO");
  const catatan = normalizeOptionalText(payload.catatan, 1000, "INVALID_NOTES");
  const berkasId = payload.berkasId
    ? normalizeUuid(payload.berkasId, "INVALID_ATTACHMENT_ID")
    : null;

  const [program, kk] = await Promise.all([
    prisma.programBansos.findUnique({
      where: { id: programBansosId },
      select: { id: true, nama: true, isAktif: true },
    }),
    prisma.kartuKeluarga.findUnique({
      where: { id: kkId },
      select: { id: true, status: true, rtId: true, rt: { select: { rwId: true } } },
    }),
  ]);

  if (!program) throw new Error("PROGRAM_NOT_FOUND");
  if (!program.isAktif) throw new Error("PROGRAM_NOT_ACTIVE");
  if (!kk) throw new Error("KK_NOT_FOUND");
  if (kk.status !== StatusKk.AKTIF) throw new Error("KK_NOT_ACTIVE");

  if (berkasId) {
    const berkas = await prisma.berkas.findUnique({
      where: { id: berkasId },
      select: { id: true },
    });
    if (!berkas) throw new Error("ATTACHMENT_NOT_FOUND");
  }

  return mapDbError(
    prisma.$transaction(async (tx) => {
      const created = await tx.penerimaBansos.create({
        data: {
          programBansosId,
          kkId,
          periodeMulai,
          periodeSelesai,
          status: payload.status ?? StatusBansos.USULAN,
          noReferensi,
          berkasId,
          catatan,
        },
        select: RECIPIENT_SELECT,
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? null,
        actorRole: auditContext?.actorRole ?? null,
        rwId: kk.rt.rwId,
        rtId: kk.rtId,
        aksi: "SOCIAL_ASSISTANCE_RECIPIENT_CREATED",
        entitas: "penerima_bansos",
        entitasId: created.id,
        ringkasan: `Mendaftarkan KK ke program bansos ${program.nama ?? ""}`.trim(),
        dataBaru: {
          programBansosId,
          kkId,
          status: created.status,
          periodeMulai: created.periodeMulai.toISOString(),
          periodeSelesai: created.periodeSelesai?.toISOString() ?? null,
          noReferensi: created.noReferensi,
        },
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return formatRecipient(created, false);
    }),
    { P2002: "RECIPIENT_ALREADY_EXISTS" }
  );
}