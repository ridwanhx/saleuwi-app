import { StatusKk, StatusLangganan, StatusTagihan } from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import {
  assertRtExists,
  defaultJatuhTempo,
  normalizeDate,
  normalizePeriode,
  normalizeUuid,
} from "../_lib";

export async function generateTagihanBulanan(
  payload: {
    rtId: string;
    periode: string; // format "YYYY-MM"
    jatuhTempo?: Date | string;
    jenisIuranId?: string;
  },
  auditContext?: AuditContext
) {
  const rtId = normalizeUuid(payload.rtId, "RT_ID_REQUIRED");
  const periode = normalizePeriode(payload.periode);
  const jatuhTempo = payload.jatuhTempo
    ? normalizeDate(payload.jatuhTempo, "INVALID_JATUH_TEMPO")
    : defaultJatuhTempo(periode);
  const jenisIuranId = payload.jenisIuranId
    ? normalizeUuid(payload.jenisIuranId, "DUES_TYPE_ID_REQUIRED")
    : undefined;

  const rt = await assertRtExists(rtId);

  const subscriptions = await prisma.langgananIuran.findMany({
    where: {
      status: StatusLangganan.AKTIF,
      tanggalMulai: { lte: periode },
      ...(jenisIuranId ? { jenisIuranId } : {}),
      kartuKeluarga: {
        rtId,
        status: StatusKk.AKTIF,
        deletedAt: null,
      },
      jenisIuran: {
        rtId,
        isAktif: true,
        deletedAt: null,
      },
      tarifIuran: {
        berlakuMulai: { lte: periode },
        OR: [{ berlakuSampai: null }, { berlakuSampai: { gte: periode } }],
      },
    },
    select: {
      id: true,
      kkId: true,
      jenisIuranId: true,
      tarifIuran: { select: { nominal: true } },
    },
  });

  // Constraint ck_tagihan_nominal_pos mewajibkan nominal > 0 (tarif Rp0 dilewati)
  const candidates = subscriptions
    .filter((s) => s.tarifIuran.nominal > BigInt(0))
    .map((s) => ({
      kkId: s.kkId,
      jenisIuranId: s.jenisIuranId,
      langgananId: s.id,
      periode,
      nominal: s.tarifIuran.nominal,
      jatuhTempo,
      status: StatusTagihan.BELUM_BAYAR,
    }));

  if (candidates.length === 0) {
    return { periode: payload.periode, eligible: 0, createdCount: 0 };
  }

  return await prisma.$transaction(async (tx) => {
    const result = await tx.tagihan.createMany({
      data: candidates,
      skipDuplicates: true, // idempoten terhadap unique (kk_id, jenis_iuran_id, periode)
    });

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: rt.rwId,
      rtId,
      aksi: "MONTHLY_BILLS_GENERATED",
      entitas: "tagihan",
      entitasId: rtId,
      ringkasan: `Generate tagihan periode ${payload.periode}: ${result.count} tagihan baru`,
      dataBaru: {
        periode: payload.periode,
        eligible: candidates.length,
        createdCount: result.count,
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return {
      periode: payload.periode,
      eligible: candidates.length,
      createdCount: result.count,
    };
  });
}