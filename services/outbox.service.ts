import type { Prisma } from "@/app/generated/prisma/client";

export type DomainEventType =
  | "warga.status_changed"
  | "kk.deactivated"
  | "payment.settled"
  | "letter.issued";

export async function recordOutboxEvent(
  tx: Prisma.TransactionClient,
  input: {
    eventType: DomainEventType;
    aggregateId: string;
    rwId?: string | null;
    rtId?: string | null;
    payload: Prisma.InputJsonValue;
  }
) {
  return tx.outboxEvent.create({
    data: {
      eventType: input.eventType,
      aggregateId: input.aggregateId,
      rwId: input.rwId ?? null,
      rtId: input.rtId ?? null,
      payload: input.payload,
    },
  });
}