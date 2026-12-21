import { Prisma } from "@/app/generated/prisma/client";
import { StatusLangganan } from "@/app/generated/prisma/enums";
import { decryptNoKk } from "@/lib/nik-crypto";
import prisma from "@/lib/prisma";
import { maskNoKk } from "@/services/civil-registry/_lib";
import { serializeTarif, type FinanceScopeFilter } from "../_lib";

export async function retrieveLanggananIuran(options?: {
  scope?: FinanceScopeFilter;
  rtId?: string;
  kkId?: string;
  jenisIuranId?: string;
  status?: StatusLangganan;
  maskNoKk?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, Math.floor(options?.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(options?.pageSize ?? 20)));
  const shouldMask = options?.maskNoKk ?? true;

  const keyword = options?.search?.trim();

  const scopeOr: Prisma.LanggananIuranWhereInput[] = [];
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

  const where: Prisma.LanggananIuranWhereInput = {
    AND: [
      { kartuKeluarga: { deletedAt: null } },
      ...(scopeOr.length > 0 ? [{ OR: scopeOr }] : []),
      ...(options?.rtId ? [{ kartuKeluarga: { rtId: options.rtId } }] : []),
      ...(options?.kkId ? [{ kkId: options.kkId }] : []),
      ...(options?.jenisIuranId ? [{ jenisIuranId: options.jenisIuranId }] : []),
      ...(options?.status ? [{ status: options.status }] : []),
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

  const [total, rows] = await prisma.$transaction([
    prisma.langgananIuran.count({ where }),
    prisma.langgananIuran.findMany({
      where,
      select: {
        id: true,
        kkId: true,
        jenisIuranId: true,
        tarifIuranId: true,
        tanggalMulai: true,
        tanggalBerhenti: true,
        status: true,
        alasanBerhenti: true,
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
        jenisIuran: { select: { id: true, kode: true, nama: true } },
        tarifIuran: { select: { id: true, namaKategori: true, nominal: true } },
      },
      orderBy: [{ createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const data = rows.map(({ kartuKeluarga, tarifIuran, ...rest }) => {
    const plainNoKk = decryptNoKk(kartuKeluarga.noKkEnc);
    return {
      ...rest,
      tarifIuran: serializeTarif(tarifIuran),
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