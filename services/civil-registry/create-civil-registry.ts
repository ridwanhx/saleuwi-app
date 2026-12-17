import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { encryptNoKk, hashNoKk } from "@/lib/nik-crypto";
import { recordAuditLog } from "@/services/audit.service";
import {
  assertRtExists,
  maskNoKk,
  normalizeDate,
  normalizeNoKk,
  normalizeOptionalText,
  normalizeRequiredText,
} from "./_lib";
import { StatusKk } from "@/app/generated/prisma/enums";

export async function createKartuKeluarga(
  payload: {
    rtId: string;
    noKk: string;
    alamatJalan: string;
    blok?: string | null;
    nomorRumah: string;
    kodePos?: string | null;
    tanggalDikeluarkan?: Date | null;
    tanggalTerdaftar: Date;
  },
  auditContext?: AuditContext
) {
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

  const created = await prisma.$transaction(async (tx) => {
    const rt = await tx.rt.findUnique({
      where: { id: rtId },
      select: { rwId: true },
    });

    const kk = await tx.kartuKeluarga.create({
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

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: rt?.rwId ?? null,
      rtId: kk.rtId,
      aksi: "KK_CREATED",
      entitas: "kartu_keluarga",
      entitasId: kk.id,
      ringkasan: `Menambahkan Kartu Keluarga (${maskNoKk(noKk)})`,
      dataBaru: {
        rtId: kk.rtId,
        noKkMasked: maskNoKk(noKk),
        alamatJalan: kk.alamatJalan,
        nomorRumah: kk.nomorRumah,
        status: kk.status,
        tanggalTerdaftar: kk.tanggalTerdaftar.toISOString(),
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return kk;
  });

  return { ...created, noKk };
}