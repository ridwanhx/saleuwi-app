import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import {
  normalizeDate,
  normalizeNonNegativeRupiah,
  normalizeRequiredText,
  normalizeUuid,
  serializeTarif,
} from "../_lib";

export async function addTarifIuran(
  jenisIuranId: string,
  payload: {
    namaKategori: string;
    nominal: number | bigint;
    berlakuMulai: Date | string;
    berlakuSampai?: Date | string | null;
  },
  auditContext?: AuditContext
) {
  const duesTypeId = normalizeUuid(jenisIuranId, "DUES_TYPE_ID_REQUIRED");
  const namaKategori = normalizeRequiredText(
    payload.namaKategori,
    60,
    "INVALID_TARIF_CATEGORY"
  );
  const nominal = normalizeNonNegativeRupiah(payload.nominal);
  const berlakuMulai = normalizeDate(payload.berlakuMulai, "INVALID_TANGGAL_MULAI");
  const berlakuSampai = payload.berlakuSampai
    ? normalizeDate(payload.berlakuSampai, "INVALID_TANGGAL_SAMPAI")
    : null;

  if (berlakuSampai && berlakuSampai < berlakuMulai) {
    throw new Error("INVALID_TARIF_DATE_RANGE");
  }

  const duesType = await prisma.jenisIuran.findFirst({
    where: { id: duesTypeId, deletedAt: null },
    select: { id: true, rtId: true, nama: true, rt: { select: { rwId: true } } },
  });
  if (!duesType) throw new Error("DUES_TYPE_NOT_FOUND");

  return await prisma.$transaction(async (tx) => {
    const created = await tx.tarifIuran.create({
      data: {
        jenisIuranId: duesTypeId,
        namaKategori,
        nominal,
        berlakuMulai,
        berlakuSampai,
      },
      select: {
        id: true,
        jenisIuranId: true,
        namaKategori: true,
        nominal: true,
        berlakuMulai: true,
        berlakuSampai: true,
      },
    });

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: duesType.rt.rwId,
      rtId: duesType.rtId,
      aksi: "TARIF_IURAN_CREATED",
      entitas: "tarif_iuran",
      entitasId: created.id,
      ringkasan: `Menambah tarif ${created.namaKategori} pada ${duesType.nama}`,
      dataBaru: {
        namaKategori: created.namaKategori,
        nominal: Number(created.nominal),
        berlakuMulai: created.berlakuMulai.toISOString(),
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return serializeTarif(created);
  });
}

export async function closeTarifIuran(
  tarifId: string,
  berlakuSampai: Date | string,
  auditContext?: AuditContext
) {
  const id = normalizeUuid(tarifId, "TARIF_ID_REQUIRED");
  const endDate = normalizeDate(berlakuSampai, "INVALID_TANGGAL_SAMPAI");

  const existing = await prisma.tarifIuran.findUnique({
    where: { id },
    select: {
      id: true,
      namaKategori: true,
      berlakuMulai: true,
      jenisIuran: {
        select: { rtId: true, rt: { select: { rwId: true } } },
      },
    },
  });
  if (!existing) throw new Error("TARIF_NOT_FOUND");
  if (endDate < existing.berlakuMulai) throw new Error("INVALID_TARIF_DATE_RANGE");

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.tarifIuran.update({
      where: { id },
      data: { berlakuSampai: endDate },
      select: {
        id: true,
        namaKategori: true,
        nominal: true,
        berlakuMulai: true,
        berlakuSampai: true,
      },
    });

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: existing.jenisIuran.rt.rwId,
      rtId: existing.jenisIuran.rtId,
      aksi: "TARIF_IURAN_CLOSED",
      entitas: "tarif_iuran",
      entitasId: updated.id,
      ringkasan: `Menutup masa berlaku tarif ${existing.namaKategori}`,
      dataBaru: { berlakuSampai: endDate.toISOString() },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return serializeTarif(updated);
  });
}