import { StatusKk, StatusLangganan } from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { normalizeDate, normalizeUuid, serializeTarif } from "../_lib";

export async function subscribeDues(
  payload: {
    kkId: string;
    jenisIuranId: string;
    tarifIuranId: string;
    tanggalMulai: Date | string;
  },
  auditContext?: AuditContext
) {
  const kkId = normalizeUuid(payload.kkId, "KK_ID_REQUIRED");
  const jenisIuranId = normalizeUuid(payload.jenisIuranId, "DUES_TYPE_ID_REQUIRED");
  const tarifIuranId = normalizeUuid(payload.tarifIuranId, "TARIF_ID_REQUIRED");
  const tanggalMulai = normalizeDate(payload.tanggalMulai, "INVALID_TANGGAL_MULAI");

  const [kk, duesType, tarif, existingActive] = await Promise.all([
    prisma.kartuKeluarga.findFirst({
      where: { id: kkId, deletedAt: null },
      select: { id: true, rtId: true, status: true, rt: { select: { rwId: true } } },
    }),
    prisma.jenisIuran.findFirst({
      where: { id: jenisIuranId, deletedAt: null },
      select: { id: true, rtId: true, nama: true, isAktif: true },
    }),
    prisma.tarifIuran.findUnique({
      where: { id: tarifIuranId },
      select: { id: true, jenisIuranId: true, namaKategori: true, nominal: true },
    }),
    prisma.langgananIuran.findFirst({
      where: { kkId, jenisIuranId, status: StatusLangganan.AKTIF },
      select: { id: true },
    }),
  ]);

  if (!kk) throw new Error("KK_NOT_FOUND");
  if (kk.status !== StatusKk.AKTIF) throw new Error("KK_NOT_ACTIVE");
  if (!duesType) throw new Error("DUES_TYPE_NOT_FOUND");
  if (!duesType.isAktif) throw new Error("DUES_TYPE_INACTIVE");
  if (kk.rtId !== duesType.rtId) throw new Error("RT_MISMATCH");
  if (!tarif || tarif.jenisIuranId !== jenisIuranId) throw new Error("TARIF_NOT_FOUND");
  if (existingActive) throw new Error("SUBSCRIPTION_ALREADY_ACTIVE");

  return await prisma.$transaction(async (tx) => {
    const created = await tx.langgananIuran.create({
      data: {
        kkId,
        jenisIuranId,
        tarifIuranId,
        tanggalMulai,
        status: StatusLangganan.AKTIF,
      },
      select: {
        id: true,
        kkId: true,
        jenisIuranId: true,
        tarifIuranId: true,
        tanggalMulai: true,
        status: true,
        tarifIuran: { select: { namaKategori: true, nominal: true } },
      },
    });

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: kk.rt.rwId,
      rtId: kk.rtId,
      aksi: "SUBSCRIPTION_CREATED",
      entitas: "langganan_iuran",
      entitasId: created.id,
      ringkasan: `Mengaktifkan langganan iuran ${duesType.nama} (${tarif.namaKategori})`,
      dataBaru: {
        kkId,
        jenisIuranId,
        tarifIuranId,
        nominal: Number(tarif.nominal),
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return {
      ...created,
      tarifIuran: serializeTarif(created.tarifIuran),
    };
  });
}