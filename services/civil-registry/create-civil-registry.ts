import prisma from "@/lib/prisma";
import { encryptNoKk, hashNoKk } from "@/lib/nik-crypto";
import {
  assertRtExists,
  normalizeDate,
  normalizeNoKk,
  normalizeOptionalText,
  normalizeRequiredText,
} from "./_lib";
import { StatusKk } from "@/app/generated/prisma/enums";

export async function createKartuKeluarga(payload: {
  rtId: string;
  noKk: string;
  alamatJalan: string;
  blok?: string | null;
  nomorRumah: string;
  kodePos?: string | null;
  tanggalDikeluarkan?: Date | null;
  tanggalTerdaftar: Date;
}) {
  const rtId = payload.rtId.trim();
  if (!rtId) throw new Error("RT_ID_REQUIRED");

  const noKk = normalizeNoKk(payload.noKk);
  const noKkHash = hashNoKk(noKk);
  const alamatJalan = normalizeRequiredText(payload.alamatJalan, 150, "INVALID_ALAMAT");
  const nomorRumah = normalizeRequiredText(payload.nomorRumah, 20, "INVALID_NOMOR_RUMAH");
  const blok = normalizeOptionalText(payload.blok, 20, "INVALID_BLOK");
  const kodePos = normalizeOptionalText(payload.kodePos, 10, "INVALID_KODE_POS");
  const tanggalTerdaftar = normalizeDate(payload.tanggalTerdaftar, "INVALID_TANGGAL_TERDAFTAR");
  const tanggalDikeluarkan = payload.tanggalDikeluarkan
    ? normalizeDate(payload.tanggalDikeluarkan, "INVALID_TANGGAL_DIKELUARKAN")
    : null;

  await assertRtExists(rtId);

  const existing = await prisma.kartuKeluarga.findUnique({
    where: { noKkHash },
    select: { id: true },
  });
  if (existing) throw new Error("NO_KK_ALREADY_EXISTS");

  const created = await prisma.kartuKeluarga.create({
    data: {
      rtId,
      noKkEnc: encryptNoKk(noKk),
      noKkHash,
      alamatJalan,
      blok,
      nomorRumah,
      kodePos,
      tanggalDikeluarkan,
      tanggalTerdaftar,
      status: StatusKk.AKTIF,
    },
    select: {
      id: true,
      rtId: true,
      alamatJalan: true,
      blok: true,
      nomorRumah: true,
      kodePos: true,
      status: true,
      tanggalTerdaftar: true,
    },
  });

  return { ...created, noKk };
}