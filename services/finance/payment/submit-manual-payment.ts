import {
  MetodePembayaran,
  StatusPembayaran,
  StatusTagihan,
} from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { normalizeDate, normalizeOptionalText, normalizeUuid } from "../_lib";

export async function submitManualPayment(
  payload: {
    kkId: string;
    tagihanIds: string[];
    berkasId: string;
    tanggalTransfer: Date | string;
    bankPengirim?: string | null;
    namaPengirim?: string | null;
    diajukanOleh: string;
  },
  auditContext?: AuditContext
) {
  const kkId = normalizeUuid(payload.kkId, "KK_ID_REQUIRED");
  const berkasId = normalizeUuid(payload.berkasId, "BERKAS_ID_REQUIRED");
  const diajukanOleh = normalizeUuid(payload.diajukanOleh, "USER_ID_REQUIRED");
  const tanggalTransfer = normalizeDate(payload.tanggalTransfer, "INVALID_TANGGAL_TRANSFER");
  const bankPengirim = payload.bankPengirim?.trim()
    ? normalizeOptionalText(payload.bankPengirim, 60, "INVALID_BANK_NAME")
    : null;
  const namaPengirim = payload.namaPengirim?.trim()
    ? normalizeOptionalText(payload.namaPengirim, 100, "INVALID_SENDER_NAME")
    : null;

  const uniqueTagihanIds = Array.from(
    new Set(payload.tagihanIds.map((id) => normalizeUuid(id, "TAGIHAN_ID_REQUIRED")))
  );
  if (uniqueTagihanIds.length === 0) throw new Error("TAGIHAN_IDS_REQUIRED");

  const [kk, berkas] = await Promise.all([
    prisma.kartuKeluarga.findFirst({
      where: { id: kkId, deletedAt: null },
      select: { id: true, rtId: true, rt: { select: { rwId: true } } },
    }),
    prisma.berkas.findUnique({
      where: { id: berkasId },
      select: { id: true },
    }),
  ]);
  if (!kk) throw new Error("KK_NOT_FOUND");
  if (!berkas) throw new Error("BERKAS_NOT_FOUND");

  return await prisma.$transaction(async (tx) => {
    const bills = await tx.tagihan.findMany({
      where: {
        id: { in: uniqueTagihanIds },
        kkId,
        status: StatusTagihan.BELUM_BAYAR,
      },
      select: { id: true, nominal: true },
    });

    if (bills.length !== uniqueTagihanIds.length) {
      throw new Error("TAGIHAN_NOT_ELIGIBLE");
    }

    const totalBayar = bills.reduce((sum, b) => sum + b.nominal, BigInt(0));

    const created = await tx.pembayaran.create({
      data: {
        kkId,
        metode: MetodePembayaran.TRANSFER_MANUAL,
        status: StatusPembayaran.PENDING,
        totalBayar,
        biayaLayanan: BigInt(0),
        diajukanOleh,
        manual: {
          create: {
            berkasId,
            bankPengirim,
            namaPengirim,
            tanggalTransfer,
          },
        },
        pembayaranTagihan: {
          create: bills.map((b) => ({
            tagihanId: b.id,
            nominalDialokasikan: b.nominal,
          })),
        },
      },
      select: {
        id: true,
        kkId: true,
        metode: true,
        status: true,
        totalBayar: true,
        createdAt: true,
      },
    });

    const updatedBills = await tx.tagihan.updateMany({
      where: {
        id: { in: uniqueTagihanIds },
        status: StatusTagihan.BELUM_BAYAR,
      },
      data: { status: StatusTagihan.MENUNGGU_VERIFIKASI },
    });
    if (updatedBills.count !== uniqueTagihanIds.length) {
      throw new Error("TAGIHAN_CONFLICT");
    }

    await recordAuditLog(tx, {
      actorId: diajukanOleh,
      actorRole: auditContext?.actorRole ?? null,
      rwId: kk.rt.rwId,
      rtId: kk.rtId,
      aksi: "PAYMENT_SUBMITTED",
      entitas: "pembayaran",
      entitasId: created.id,
      ringkasan: `Mengajukan pembayaran manual untuk ${bills.length} tagihan`,
      dataBaru: {
        totalBayar: Number(created.totalBayar),
        tagihanIds: uniqueTagihanIds,
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return {
      ...created,
      totalBayar: Number(created.totalBayar),
    };
  });
}