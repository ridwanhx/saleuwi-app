import { Prisma } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";

export type AuditDbClient = Prisma.TransactionClient | typeof prisma;

export interface RecordAuditLogInput {
  actorId?: string | null;
  actorRole?: string | null;
  rwId?: string | null;
  rtId?: string | null;
  aksi: string;
  entitas: string;
  entitasId?: string | null;
  ringkasan?: string | null;
  dataLama?: Prisma.InputJsonValue | null;
  dataBaru?: Prisma.InputJsonValue | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function recordAuditLog(
  db: AuditDbClient,
  input: RecordAuditLogInput
) {
  return db.auditLog.create({
    data: {
      actorId: input.actorId ?? null,
      actorRole: input.actorRole ?? null,
      rwId: input.rwId ?? null,
      rtId: input.rtId ?? null,
      aksi: input.aksi,
      entitas: input.entitas,
      entitasId: input.entitasId ?? null,
      ringkasan: input.ringkasan ?? null,
      dataLama: input.dataLama ?? Prisma.JsonNull,
      dataBaru: input.dataBaru ?? Prisma.JsonNull,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
    },
  });
}