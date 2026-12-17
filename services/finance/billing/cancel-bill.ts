import { StatusTagihan } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";

export type AuditContext = {
  actorId: string;
  actorRole?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export async function cancelTagihan(
  tagihanId: string,
  payload: { alasan: string },
  audit: AuditContext
) {
  const id = tagihanId.trim();
  const alasan = payload.alasan.trim();
  if (!id) throw new Error("TAGIHAN_ID_REQUIRED");
  if (!alasan) throw new Error("ALASAN_REQUIRED");

  return await prisma.$transaction(async (tx) => {
    const existing = await tx.tagihan.findUnique({
      where: { id },
      select: {
        id: true,
        kkId: true,
        jenisIuranId: true,
        periode: true,
        nominal: true,
        status: true,
        kartuKeluarga: {
          select: { rtId: true, rt: { select: { rwId: true } } },
        },
      },
    });

    if (!existing) throw new Error("TAGIHAN_NOT_FOUND");
    if (existing.status === StatusTagihan.LUNAS) {
      throw new Error("TAGIHAN_LUNAS_PROTECTED");
    }
    if (existing.status === StatusTagihan.MENUNGGU_VERIFIKASI) {
      throw new Error("TAGIHAN_MENUNGGU_VERIFIKASI");
    }
    if (existing.status !== StatusTagihan.BELUM_BAYAR) {
      throw new Error("TAGIHAN_NOT_CANCELLABLE");
    }

    // updateMany untuk mencegah race condition jika pembayaran masuk bersamaan
    const res = await tx.tagihan.updateMany({
      where: { id, status: StatusTagihan.BELUM_BAYAR },
      data: {
        status: StatusTagihan.DIBATALKAN,
        dihentikanPada: new Date(),
        alasanHenti: alasan,
      },
    });
    if (res.count !== 1) throw new Error("TAGIHAN_STATUS_CONFLICT");

    const updated = await tx.tagihan.findUniqueOrThrow({
      where: { id },
      select: {
        id: true,
        status: true,
        dihentikanPada: true,
        alasanHenti: true,
      },
    });

    await recordAuditLog(tx, {
      actorId: audit.actorId,
      actorRole: audit.actorRole ?? null,
      rwId: existing.kartuKeluarga.rt.rwId,
      rtId: existing.kartuKeluarga.rtId,
      aksi: "TAGIHAN_CANCELLED",
      entitas: "tagihan",
      entitasId: updated.id,
      ringkasan: `Membatalkan tagihan periode ${existing.periode.toISOString().slice(0, 7)} (${alasan})`,
      dataLama: {
        status: existing.status,
        nominal: existing.nominal.toString(),
      },
      dataBaru: {
        status: updated.status,
        alasanHenti: updated.alasanHenti,
        dihentikanPada: updated.dihentikanPada?.toISOString() ?? null,
      },
      ipAddress: audit.ipAddress ?? null,
      userAgent: audit.userAgent ?? null,
    });

    return updated;
  });
}