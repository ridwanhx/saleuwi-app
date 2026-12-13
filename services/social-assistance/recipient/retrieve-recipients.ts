import { Prisma } from "@/app/generated/prisma/client";
import { HubunganKeluarga, StatusBansos } from "@/app/generated/prisma/enums";
import { hashNoKk } from "@/lib/nik-crypto";
import prisma from "@/lib/prisma";
import {
  formatRecipient,
  RECIPIENT_SELECT,
  type SocialAssistanceScopeFilter,
} from "../_lib";

export async function retrieveRecipients(params: {
  scope?: SocialAssistanceScopeFilter;
  programBansosId?: string;
  kkId?: string;
  rtId?: string;
  status?: StatusBansos;
  search?: string;
  page?: number;
  pageSize?: number;
  maskNoKk?: boolean;
}) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 20));
  const skip = (page - 1) * pageSize;
  const shouldMask = params.maskNoKk ?? true;
  const search = params.search?.trim() || undefined;

  const scope = params.scope;
  if (scope && scope.rwIds.length === 0 && scope.rtIds.length === 0 && !scope.kkId) {
    return { data: [], total: 0, page, pageSize };
  }

  const scopeConditions: Prisma.PenerimaBansosWhereInput[] = [];
  if (scope) {
    if (scope.rwIds.length > 0) {
      scopeConditions.push({ kartuKeluarga: { rt: { rwId: { in: scope.rwIds } } } });
    }
    if (scope.rtIds.length > 0) {
      scopeConditions.push({ kartuKeluarga: { rtId: { in: scope.rtIds } } });
    }
    if (scope.kkId) scopeConditions.push({ kkId: scope.kkId });
  }

  const isFullNoKk = Boolean(search && /^\d{16}$/.test(search));

  const where: Prisma.PenerimaBansosWhereInput = {
    AND: [
      { kartuKeluarga: { deletedAt: null } },
      ...(scopeConditions.length > 0 ? [{ OR: scopeConditions }] : []),
      ...(params.programBansosId ? [{ programBansosId: params.programBansosId }] : []),
      ...(params.kkId ? [{ kkId: params.kkId }] : []),
      ...(params.rtId ? [{ kartuKeluarga: { rtId: params.rtId } }] : []),
      ...(params.status ? [{ status: params.status }] : []),
      ...(search
        ? [
            {
              OR: [
                { noReferensi: { contains: search, mode: "insensitive" as const } },
                { programBansos: { nama: { contains: search, mode: "insensitive" as const } } },
                ...(isFullNoKk ? [{ kartuKeluarga: { noKkHash: hashNoKk(search) } }] : []),
                {
                  kartuKeluarga: {
                    warga: {
                      some: {
                        hubunganKeluarga: HubunganKeluarga.KEPALA_KELUARGA,
                        namaLengkap: { contains: search, mode: "insensitive" as const },
                      },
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
    prisma.penerimaBansos.count({ where }),
    prisma.penerimaBansos.findMany({
      where,
      orderBy: [{ periodeMulai: "desc" }],
      skip,
      take: pageSize,
      select: RECIPIENT_SELECT,
    }),
  ]);

  return {
    data: rows.map((row) => formatRecipient(row, shouldMask)),
    total,
    page,
    pageSize,
  };
}