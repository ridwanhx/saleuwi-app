import {
  AlasanBerhentiLangganan,
  OutboxStatus,
  StatusLangganan,
  StatusTagihan,
} from "@/app/generated/prisma/enums";
import type { Prisma } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";

type KkDeactivatedPayload = {
  kkId?: string;
  reason?: string;
  effectiveDate?: string;
};

export async function deactivateFinanceForKk(
  tx: Prisma.TransactionClient,
  params: {
    kkId: string;
    effectiveDate: Date;
    alasanHenti?: string;
    includeCurrentMonth?: boolean;
    rwId?: string | null;
    rtId?: string | null;
  }
) {
  const {
    kkId,
    effectiveDate,
    alasanHenti = "KK dinonaktifkan",
    includeCurrentMonth = false,
  } = params;

  const currentMonthStart = new Date(
    Date.UTC(effectiveDate.getUTCFullYear(), effectiveDate.getUTCMonth(), 1)
  );

  const stoppedSubscriptions = await tx.langgananIuran.updateMany({
    where: { kkId, status: StatusLangganan.AKTIF },
    data: {
      status: StatusLangganan.BERHENTI,
      tanggalBerhenti: effectiveDate,
      alasanBerhenti: AlasanBerhentiLangganan.KK_NONAKTIF,
    },
  });

  const stoppedBills = await tx.tagihan.updateMany({
    where: {
      kkId,
      status: StatusTagihan.BELUM_BAYAR,
      periode: includeCurrentMonth
        ? { gte: currentMonthStart }
        : { gt: currentMonthStart },
    },
    data: {
      status: StatusTagihan.DIHENTIKAN,
      dihentikanPada: new Date(),
      alasanHenti,
    },
  });

  let { rwId = null, rtId = null } = params;
  if (!rwId || !rtId) {
    const kk = await tx.kartuKeluarga.findUnique({
      where: { id: kkId },
      select: { rtId: true, rt: { select: { rwId: true } } },
    });
    rtId = rtId ?? kk?.rtId ?? null;
    rwId = rwId ?? kk?.rt.rwId ?? null;
  }

  await recordAuditLog(tx, {
    actorId: null,
    actorRole: "SYSTEM_OUTBOX",
    rwId,
    rtId,
    aksi: "KK_FINANCE_DEACTIVATED",
    entitas: "kartu_keluarga",
    entitasId: kkId,
    ringkasan: `Penghentian otomatis KK ${kkId}: ${stoppedSubscriptions.count} langganan & ${stoppedBills.count} tagihan dihentikan`,
    dataBaru: {
      kkId,
      effectiveDate: effectiveDate.toISOString(),
      includeCurrentMonth,
      alasanHenti,
      stoppedSubscriptions: stoppedSubscriptions.count,
      stoppedBills: stoppedBills.count,
    },
  });

  return {
    stoppedSubscriptions: stoppedSubscriptions.count,
    stoppedBills: stoppedBills.count,
  };
}

export async function processFinanceOutboxEvents(limit = 50) {
  const events = await prisma.outboxEvent.findMany({
    where: {
      status: OutboxStatus.PENDING,
      eventType: { in: ["kk.deactivated"] },
    },
    orderBy: { createdAt: "asc" },
    take: limit,
  });

  let processed = 0;
  let failed = 0;

  for (const event of events) {
    try {
      const payload = event.payload as KkDeactivatedPayload;
      const kkId = payload.kkId ?? event.aggregateId;
      const effectiveDate = payload.effectiveDate
        ? new Date(payload.effectiveDate)
        : new Date();

      await prisma.$transaction(async (tx) => {
        await deactivateFinanceForKk(tx, {
          kkId,
          effectiveDate,
          alasanHenti: "KK dinonaktifkan",
          includeCurrentMonth: false,
          rwId: event.rwId,
          rtId: event.rtId,
        });

        await tx.outboxEvent.update({
          where: { id: event.id },
          data: {
            status: OutboxStatus.PROCESSED,
            attempts: { increment: 1 },
            processedAt: new Date(),
            lastError: null,
          },
        });
      });

      processed += 1;
    } catch (error) {
      failed += 1;
      await prisma.outboxEvent.update({
        where: { id: event.id },
        data: {
          status: OutboxStatus.FAILED,
          attempts: { increment: 1 },
          lastError: error instanceof Error ? error.message : "UNKNOWN_ERROR",
        },
      });
    }
  }

  return { fetched: events.length, processed, failed };
}