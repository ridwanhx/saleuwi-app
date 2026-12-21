import { Prisma } from "@/app/generated/prisma/client";
import { StatusTagihan } from "@/app/generated/prisma/enums";
import { decryptNoKk } from "@/lib/nik-crypto";
import prisma from "@/lib/prisma";
import { maskNoKk } from "@/services/civil-registry/_lib";
import { normalizePeriode, type FinanceScopeFilter } from "../_lib";

export async function retrieveTagihan(options?: {
  scope?: FinanceScopeFilter;
  rtId?: string;
  kkId?: string;
  jenisIuranId?: string;
  status?: StatusTagihan;
  periode?: string;
  maskNoKk?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, Math.floor(options?.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(options?.pageSize ?? 20)));
  const shouldMask = options?.maskNoKk ?? true;
  const periodeDate = options?.periode ? normalizePeriode(options.periode) : undefined;
  const keyword = options?.search?.trim();

  const scopeOr: Prisma.TagihanWhereInput[] = [];
  if (options?.scope && !options.scope.isGlobal) {
    if (options.scope.rwIds.length > 0) {
      scopeOr.push({ kartuKeluarga: { rt: { rwId: { in: options.scope.rwIds } } } });
    }
    if (options.scope.rtIds.length > 0) {
      scopeOr.push({ kartuKeluarga: { rtId: { in: options.scope.rtIds } } });
    }
    if (options.scope.kkId) {
      scopeOr.push({ kkId: options.scope.kkId });
    }
    if (scopeOr.length === 0) return { data: [], total: 0, page, pageSize };
  }

  const where: Prisma.TagihanWhereInput = {
    AND: [
      { kartuKeluarga: { deletedAt: null } },
      ...(scopeOr.length > 0 ? [{ OR: scopeOr }] : []),
      ...(options?.rtId ? [{ kartuKeluarga: { rtId: options.rtId } }] : []),
      ...(options?.kkId ? [{ kkId: options.kkId }] : []),
      ...(options?.jenisIuranId ? [{ jenisIuranId: options.jenisIuranId }] : []),
      ...(options?.status ? [{ status: options.status }] : []),
      ...(periodeDate ? [{ periode: periodeDate }] : []),
      ...(keyword
        ? [
            {
              OR: [
                {
                  kartuKeluarga: {
                    warga: {
                      some: {
                        hubunganKeluarga: "KEPALA_KELUARGA" as const,
                        namaLengkap: { contains: keyword, mode: "insensitive" as const },
                      },
                    },
                  },
                },
                {
                  jenisIuran: {
                    nama: { contains: keyword, mode: "insensitive" as const },
                  },
                },
                {
                  jenisIuran: {
                    kode: { contains: keyword, mode: "insensitive" as const },
                  },
                },
              ],
            },
          ]
        : []),
    ],
  };

  const [total, rows] = await Promise.all([
    prisma.tagihan.count({ where }),
    prisma.tagihan.findMany({
      where,
      select: {
        id: true,
        kkId: true,
        jenisIuranId: true,
        periode: true,
        nominal: true,
        jatuhTempo: true,
        status: true,
        lunasPada: true,
        dihentikanPada: true,
        alasanHenti: true,
        jenisIuran: { select: { id: true, kode: true, nama: true } },
        kartuKeluarga: {
          select: {
            id: true,
            noKkEnc: true,
            alamatJalan: true,
            nomorRumah: true,
            rt: { select: { id: true, nomor: true } },
            warga: {
              where: { hubunganKeluarga: "KEPALA_KELUARGA" },
              take: 1,
              select: { id: true, namaLengkap: true },
            },
          },
        },
      },
      orderBy: [{ periode: "desc" }, { jatuhTempo: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const data = rows.map(({ nominal, kartuKeluarga, ...rest }) => {
    const plainNoKk = decryptNoKk(kartuKeluarga.noKkEnc);
    return {
      ...rest,
      nominal: Number(nominal),
      kartuKeluarga: {
        id: kartuKeluarga.id,
        noKk: shouldMask ? maskNoKk(plainNoKk) : plainNoKk,
        alamatJalan: kartuKeluarga.alamatJalan,
        nomorRumah: kartuKeluarga.nomorRumah,
        rt: kartuKeluarga.rt,
        kepalaKeluarga: kartuKeluarga.warga[0] ?? null,
      },
    };
  });

  return { data, total, page, pageSize };
}