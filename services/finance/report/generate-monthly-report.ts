import { StatusLaporan } from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { assertRtExists, normalizePeriode, normalizeUuid } from "../_lib";
import { retrieveCashBook } from "../ledger/retrieve-cash-book";

function serializeReport<
  T extends {
    saldoAwal: bigint;
    totalMasuk: bigint;
    totalKeluar: bigint;
    saldoAkhir: bigint;
  },
>(row: T) {
  return {
    ...row,
    saldoAwal: Number(row.saldoAwal),
    totalMasuk: Number(row.totalMasuk),
    totalKeluar: Number(row.totalKeluar),
    saldoAkhir: Number(row.saldoAkhir),
  };
}

export async function generateMonthlyReport(
  payload: {
    rtId: string;
    periode: string; // "YYYY-MM"
    dihasilkanOleh: string;
    berkasId?: string | null;
  },
  auditContext?: AuditContext
) {
  const rtId = normalizeUuid(payload.rtId, "RT_ID_REQUIRED");
  const dihasilkanOleh = normalizeUuid(payload.dihasilkanOleh, "USER_ID_REQUIRED");
  const periode = normalizePeriode(payload.periode);
  const berkasId = payload.berkasId
    ? normalizeUuid(payload.berkasId, "BERKAS_ID_REQUIRED")
    : null;

  const rt = await assertRtExists(rtId);

  if (berkasId) {
    const berkas = await prisma.berkas.findUnique({
      where: { id: berkasId },
      select: { id: true },
    });
    if (!berkas) throw new Error("BERKAS_NOT_FOUND");
  }

  const existing = await prisma.laporanKeuanganBulanan.findUnique({
    where: { rtId_periode: { rtId, periode } },
    select: { id: true, status: true },
  });

  if (existing && existing.status !== StatusLaporan.DRAFT) {
    throw new Error("REPORT_ALREADY_FINALIZED");
  }

  const endDate = new Date(
    Date.UTC(periode.getUTCFullYear(), periode.getUTCMonth() + 1, 0)
  );
  const cashBook = await retrieveCashBook({
    rtId,
    startDate: periode,
    endDate,
  });

  const saldoAwal = BigInt(cashBook.saldoAwal);
  const totalMasuk = BigInt(cashBook.totalMasuk);
  const totalKeluar = BigInt(cashBook.totalKeluar);
  const saldoAkhir = BigInt(cashBook.saldoAkhir);

  return await prisma.$transaction(async (tx) => {
    const saved = existing
      ? await tx.laporanKeuanganBulanan.update({
          where: { id: existing.id },
          data: {
            saldoAwal,
            totalMasuk,
            totalKeluar,
            saldoAkhir,
            dihasilkanOleh,
            ...(berkasId !== null ? { berkasId } : {}),
          },
          select: {
            id: true,
            rtId: true,
            periode: true,
            saldoAwal: true,
            totalMasuk: true,
            totalKeluar: true,
            saldoAkhir: true,
            status: true,
            berkasId: true,
            updatedAt: true,
          },
        })
      : await tx.laporanKeuanganBulanan.create({
          data: {
            rtId,
            periode,
            saldoAwal,
            totalMasuk,
            totalKeluar,
            saldoAkhir,
            status: StatusLaporan.DRAFT,
            dihasilkanOleh,
            berkasId,
          },
          select: {
            id: true,
            rtId: true,
            periode: true,
            saldoAwal: true,
            totalMasuk: true,
            totalKeluar: true,
            saldoAkhir: true,
            status: true,
            berkasId: true,
            updatedAt: true,
          },
        });

    await recordAuditLog(tx, {
      actorId: dihasilkanOleh,
      actorRole: auditContext?.actorRole ?? null,
      rwId: rt.rwId,
      rtId,
      aksi: "MONTHLY_REPORT_GENERATED",
      entitas: "laporan_keuangan_bulanan",
      entitasId: saved.id,
      ringkasan: `Menyusun draf laporan keuangan periode ${payload.periode}`,
      dataBaru: {
        periode: payload.periode,
        saldoAwal: cashBook.saldoAwal,
        totalMasuk: cashBook.totalMasuk,
        totalKeluar: cashBook.totalKeluar,
        saldoAkhir: cashBook.saldoAkhir,
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return serializeReport(saved);
  });
}