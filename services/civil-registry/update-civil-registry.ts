import { Prisma } from "@/app/generated/prisma/client";
import { StatusKk } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { decryptNoKk, encryptNoKk, hashNoKk } from "@/lib/nik-crypto";
import {
  assertRtExists,
  normalizeDate,
  normalizeNoKk,
  normalizeOptionalText,
  normalizeRequiredText,
} from "./_lib";

export async function updateKartuKeluarga(
  id: string,
  payload: {
    rtId?: string;
    noKk?: string;
    alamatJalan?: string;
    blok?: string | null;
    nomorRumah?: string;
    kodePos?: string | null;
    tanggalDikeluarkan?: Date | null;
    tanggalTerdaftar?: Date;
  }
) {
  const kkId = id.trim();
  if (!kkId) {
    throw new Error("KK_ID_REQUIRED");
  }

  const existingKk = await prisma.kartuKeluarga.findFirst({
    where: { id: kkId, deletedAt: null },
    select: { id: true, rtId: true, noKkHash: true, status: true },
  });

  if (!existingKk) {
    throw new Error("KK_NOT_FOUND");
  }

  if (existingKk.status !== StatusKk.AKTIF) {
    throw new Error("KK_NOT_ACTIVE");
  }

  const data: Prisma.KartuKeluargaUncheckedUpdateInput = {};

  if (payload.rtId !== undefined) {
    const rtId = payload.rtId.trim();
    if (!rtId) throw new Error("RT_ID_REQUIRED");
    if (rtId !== existingKk.rtId) {
      await assertRtExists(rtId);
      data.rtId = rtId;
    }
  }

  if (payload.noKk !== undefined) {
    const noKk = normalizeNoKk(payload.noKk);
    const noKkHash = hashNoKk(noKk);
    if (noKkHash !== existingKk.noKkHash) {
      const duplicate = await prisma.kartuKeluarga.findFirst({
        where: { noKkHash, NOT: { id: kkId } },
        select: { id: true },
      });
      if (duplicate) throw new Error("NO_KK_ALREADY_EXISTS");
      data.noKkEnc = encryptNoKk(noKk);
      data.noKkHash = noKkHash;
    }
  }

  if (payload.alamatJalan !== undefined) {
    data.alamatJalan = normalizeRequiredText(payload.alamatJalan, 150, "INVALID_ALAMAT");
  }
  if (payload.nomorRumah !== undefined) {
    data.nomorRumah = normalizeRequiredText(payload.nomorRumah, 20, "INVALID_NOMOR_RUMAH");
  }
  if (payload.blok !== undefined) {
    data.blok = normalizeOptionalText(payload.blok, 20, "INVALID_BLOK");
  }
  if (payload.kodePos !== undefined) {
    data.kodePos = normalizeOptionalText(payload.kodePos, 10, "INVALID_KODE_POS");
  }
  if (payload.tanggalDikeluarkan !== undefined) {
    data.tanggalDikeluarkan = payload.tanggalDikeluarkan
      ? normalizeDate(payload.tanggalDikeluarkan, "INVALID_TANGGAL_DIKELUARKAN")
      : null;
  }
  if (payload.tanggalTerdaftar !== undefined) {
    data.tanggalTerdaftar = normalizeDate(payload.tanggalTerdaftar, "INVALID_TANGGAL_TERDAFTAR");
  }

  const { noKkEnc, ...rest } = await prisma.kartuKeluarga.update({
    where: { id: kkId },
    data,
    select: {
      id: true,
      rtId: true,
      noKkEnc: true,
      alamatJalan: true,
      blok: true,
      nomorRumah: true,
      kodePos: true,
      tanggalDikeluarkan: true,
      status: true,
      tanggalTerdaftar: true,
    },
  });

  return { ...rest, noKk: decryptNoKk(noKkEnc) };
}