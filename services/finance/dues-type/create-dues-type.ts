import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import {
  assertRtExists,
  mapDbError,
  normalizeDate,
  normalizeDuesCode,
  normalizeNonNegativeRupiah,
  normalizeRequiredText,
  normalizeUuid,
  serializeTarif,
} from "../_lib";

export async function createJenisIuran(
  payload: {
    rtId: string;
    kode: string;
    nama: string;
    isAktif?: boolean;
    tarifAwal?: {
      namaKategori: string;
      nominal: number | bigint;
      berlakuMulai: Date | string;
      berlakuSampai?: Date | string | null;
    };
  },
  auditContext?: AuditContext
) {
  const rtId = normalizeUuid(payload.rtId, "RT_ID_REQUIRED");
  const kode = normalizeDuesCode(payload.kode);
  const nama = normalizeRequiredText(payload.nama, 100, "INVALID_DUES_NAME");
  const rt = await assertRtExists(rtId);

  let tarifData: {
    namaKategori: string;
    nominal: bigint;
    berlakuMulai: Date;
    berlakuSampai: Date | null;
  } | null = null;

  if (payload.tarifAwal) {
    const namaKategori = normalizeRequiredText(
      payload.tarifAwal.namaKategori,
      60,
      "INVALID_TARIF_CATEGORY"
    );
    const nominal = normalizeNonNegativeRupiah(payload.tarifAwal.nominal);
    const berlakuMulai = normalizeDate(
      payload.tarifAwal.berlakuMulai,
      "INVALID_TANGGAL_MULAI"
    );
    const berlakuSampai = payload.tarifAwal.berlakuSampai
      ? normalizeDate(payload.tarifAwal.berlakuSampai, "INVALID_TANGGAL_SAMPAI")
      : null;

    if (berlakuSampai && berlakuSampai < berlakuMulai) {
      throw new Error("INVALID_TARIF_DATE_RANGE");
    }

    tarifData = { namaKategori, nominal, berlakuMulai, berlakuSampai };
  }

  return await mapDbError(
    prisma.$transaction(async (tx) => {
      const created = await tx.jenisIuran.create({
        data: {
          rtId,
          kode,
          nama,
          isAktif: payload.isAktif ?? true,
          ...(tarifData ? { tarifIuran: { create: tarifData } } : {}),
        },
        select: {
          id: true,
          rtId: true,
          kode: true,
          nama: true,
          isAktif: true,
          createdAt: true,
          tarifIuran: {
            select: {
              id: true,
              namaKategori: true,
              nominal: true,
              berlakuMulai: true,
              berlakuSampai: true,
            },
          },
        },
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? null,
        actorRole: auditContext?.actorRole ?? null,
        rwId: rt.rwId,
        rtId,
        aksi: "DUES_TYPE_CREATED",
        entitas: "jenis_iuran",
        entitasId: created.id,
        ringkasan: `Membuat jenis iuran ${created.nama} (${created.kode})`,
        dataBaru: {
          kode: created.kode,
          nama: created.nama,
          isAktif: created.isAktif,
        },
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return {
        ...created,
        tarifIuran: created.tarifIuran.map(serializeTarif),
      };
    }),
    { P2002: "DUES_CODE_ALREADY_EXISTS" }
  );
}