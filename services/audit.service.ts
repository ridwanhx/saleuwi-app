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

export interface RetrieveAuditLogsParams {
  scope: {
    rwIds: string[];
    rtIds: string[];
  };
  page?: number;
  pageSize?: number;
  aksi?: string;
  entitas?: string;
  actorId?: string;
  rtId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  search?: string;
}

export async function retrieveAuditLogs(params: RetrieveAuditLogsParams) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 20));
  const skip = (page - 1) * pageSize;

  const { rwIds, rtIds } = params.scope;
  if (rwIds.length === 0 && rtIds.length === 0) {
    return {
      data: [],
      meta: { total: 0, page, pageSize, totalPages: 0 },
    };
  }

  const scopeConditions: Prisma.AuditLogWhereInput[] = [];
  if (rwIds.length > 0) scopeConditions.push({ rwId: { in: rwIds } });
  if (rtIds.length > 0) scopeConditions.push({ rtId: { in: rtIds } });

  const where: Prisma.AuditLogWhereInput = {
    AND: [
      { OR: scopeConditions },
      ...(params.aksi ? [{ aksi: params.aksi }] : []),
      ...(params.entitas ? [{ entitas: params.entitas }] : []),
      ...(params.actorId ? [{ actorId: params.actorId }] : []),
      ...(params.rtId ? [{ rtId: params.rtId }] : []),
      ...(params.dateFrom || params.dateTo
        ? [
            {
              createdAt: {
                ...(params.dateFrom ? { gte: params.dateFrom } : {}),
                ...(params.dateTo ? { lte: params.dateTo } : {}),
              },
            },
          ]
        : []),
      ...(params.search
        ? [
            {
              OR: [
                { ringkasan: { contains: params.search, mode: "insensitive" as const } },
                { aksi: { contains: params.search, mode: "insensitive" as const } },
                { entitas: { contains: params.search, mode: "insensitive" as const } },
                {
                  actor: {
                    warga: {
                      namaLengkap: { contains: params.search, mode: "insensitive" as const },
                    },
                  },
                },
              ],
            },
          ]
        : []),
    ],
  };

  const [total, rows] = await prisma.$transaction([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
      select: {
        id: true,
        aksi: true,
        entitas: true,
        entitasId: true,
        ringkasan: true,
        dataLama: true,
        dataBaru: true,
        actorRole: true,
        ipAddress: true,
        createdAt: true,
        actor: {
          select: {
            id: true,
            email: true,
            warga: {
              select: { namaLengkap: true },
            },
          },
        },
        rw: { select: { id: true, kode: true, nama: true } },
        rt: { select: { id: true, nomor: true, nama: true } },
      },
    }),
  ]);

  return {
    data: rows.map((row) => ({
      id: row.id,
      aksi: row.aksi,
      entitas: row.entitas,
      entitasId: row.entitasId,
      ringkasan: row.ringkasan,
      dataLama: row.dataLama,
      dataBaru: row.dataBaru,
      actorRole: row.actorRole,
      ipAddress: row.ipAddress,
      createdAt: row.createdAt,
      actor: row.actor
        ? {
            id: row.actor.id,
            nama: row.actor.warga?.namaLengkap ?? row.actor.email ?? "Pengguna",
          }
        : null,
      rw: row.rw,
      rt: row.rt,
    })),
    meta: {
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}