import { ArahTransaksi } from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import {
  assertRtExists,
  normalizeDate,
  normalizeOptionalText,
  normalizePositiveRupiah,
  normalizeRequiredText,
  normalizeUuid,
} from "../_lib";
import { ensureDefaultKategoriTransaksi } from "../transaction-category/default-categories";

export async function createCashTransaction(
  payload: {
    rtId: string;
    tanggal: Date | string;
    kategoriId: string;
    nominal: number | bigint;
    deskripsi: string;
    pihakTerkait?: string | null;
    berkasId?: string | null;
    dicatatOleh: string;
  },
  auditContext?: AuditContext
) {
  const rtId = normalizeUuid(payload.rtId, "RT_ID_REQUIRED");
  const kategoriId = normalizeUuid(payload.kategoriId, "CATEGORY_ID_REQUIRED");
  const dicatatOleh = normalizeUuid(payload.dicatatOleh, "USER_ID_REQUIRED");
  const tanggal = normalizeDate(payload.tanggal, "INVALID_TANGGAL");
  const nominal = normalizePositiveRupiah(payload.nominal);
  const deskripsi = normalizeRequiredText(payload.deskripsi, 1000, "INVALID_DESKRIPSI");
  const pihakTerkait = payload.pihakTerkait?.trim()
    ? normalizeOptionalText(payload.pihakTerkait, 150, "INVALID_PIHAK_TERKAIT")
    : null;
  const berkasId = payload.berkasId
    ? normalizeUuid(payload.berkasId, "BERKAS_ID_REQUIRED")
    : null;

  const [rt, kategori] = await Promise.all([
    assertRtExists(rtId),
    prisma.kategoriTransaksi.findUnique({
      where: { id: kategoriId },
      select: { id: true, rtId: true, nama: true, arah: true },
    }),
  ]);

  if (!kategori) throw new Error("CATEGORY_NOT_FOUND");
  if (kategori.rtId && kategori.rtId !== rtId) throw new Error("RT_MISMATCH");

  if (berkasId) {
    const berkas = await prisma.berkas.findUnique({
      where: { id: berkasId },
      select: { id: true },
    });
    if (!berkas) throw new Error("BERKAS_NOT_FOUND");
  }

  return await prisma.$transaction(async (tx) => {
    const created = await tx.transaksiKas.create({
      data: {
        rtId,
        tanggal,
        kategoriId,
        nominal,
        deskripsi,
        pihakTerkait,
        berkasId,
        dicatatOleh,
      },
      select: {
        id: true,
        rtId: true,
        tanggal: true,
        nominal: true,
        deskripsi: true,
        pihakTerkait: true,
        kategori: { select: { id: true, kode: true, nama: true, arah: true } },
        createdAt: true,
      },
    });

    await recordAuditLog(tx, {
      actorId: dicatatOleh,
      actorRole: auditContext?.actorRole ?? null,
      rwId: rt.rwId,
      rtId,
      aksi: "CASH_TRANSACTION_CREATED",
      entitas: "transaksi_kas",
      entitasId: created.id,
      ringkasan: `Mencatat kas ${kategori.arah} (${kategori.nama}) Rp${Number(nominal)}`,
      dataBaru: {
        arah: kategori.arah,
        nominal: Number(nominal),
        deskripsi,
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return { ...created, nominal: Number(created.nominal) };
  });
}

export async function reverseCashTransaction(
  transaksiId: string,
  payload: { alasan: string; dicatatOleh: string; tanggal?: Date | string },
  auditContext?: AuditContext
) {
  const id = normalizeUuid(transaksiId, "TRANSACTION_ID_REQUIRED");
  const dicatatOleh = normalizeUuid(payload.dicatatOleh, "USER_ID_REQUIRED");
  const alasan = normalizeRequiredText(payload.alasan, 500, "ALASAN_REQUIRED");
  const tanggal = normalizeDate(payload.tanggal ?? new Date(), "INVALID_TANGGAL");

  await ensureDefaultKategoriTransaksi();

  return await prisma.$transaction(async (tx) => {
    const original = await tx.transaksiKas.findUnique({
      where: { id },
      select: {
        id: true,
        rtId: true,
        nominal: true,
        deskripsi: true,
        rt: { select: { rwId: true } },
        kategori: { select: { arah: true } },
        koreksi: { select: { id: true }, take: 1 },
      },
    });

    if (!original) throw new Error("TRANSACTION_NOT_FOUND");
    if (original.koreksi.length > 0) {
      throw new Error("TRANSACTION_ALREADY_REVERSED");
    }

    const reversalCode =
      original.kategori.arah === ArahTransaksi.MASUK
        ? "KOREKSI_KELUAR"
        : "KOREKSI_MASUK";

    const reversalCategory = await tx.kategoriTransaksi.findFirst({
      where: { rtId: null, kode: reversalCode },
      select: { id: true, arah: true },
    });
    if (!reversalCategory) throw new Error("DEFAULT_CATEGORY_NOT_FOUND");

    const reversal = await tx.transaksiKas.create({
      data: {
        rtId: original.rtId,
        tanggal,
        kategoriId: reversalCategory.id,
        nominal: original.nominal,
        deskripsi: `Koreksi transaksi: ${alasan} (Ref: ${original.deskripsi})`,
        koreksiDariId: original.id,
        dicatatOleh,
      },
      select: {
        id: true,
        rtId: true,
        tanggal: true,
        nominal: true,
        deskripsi: true,
        koreksiDariId: true,
      },
    });

    await recordAuditLog(tx, {
      actorId: dicatatOleh,
      actorRole: auditContext?.actorRole ?? null,
      rwId: original.rt.rwId,
      rtId: original.rtId,
      aksi: "CASH_TRANSACTION_REVERSED",
      entitas: "transaksi_kas",
      entitasId: reversal.id,
      ringkasan: `Membuat transaksi pembalik untuk koreksi kas`,
      dataBaru: {
        koreksiDariId: original.id,
        nominal: Number(reversal.nominal),
        alasan,
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return { ...reversal, nominal: Number(reversal.nominal) };
  });
}