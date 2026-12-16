import { Prisma } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";
import { serializeTarif, type FinanceScopeFilter } from "../_lib";

export async function retrieveJenisIuran(options?: {
  scope?: FinanceScopeFilter;
  rtId?: string;
  isAktif?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, Math.floor(options?.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(options?.pageSize ?? 20)));
  const search = options?.search?.trim();

  const scopeOr: Prisma.JenisIuranWhereInput[] = [];
  if (options?.scope && !options.scope.isGlobal) {
    if (options.scope.rwIds.length > 0) {
      scopeOr.push({ rt: { rwId: { in: options.scope.rwIds } } });
    }
    if (options.scope.rtIds.length > 0) {
      scopeOr.push({ rtId: { in: options.scope.rtIds } });
    }
    if (scopeOr.length === 0) {
      return { data: [], total: 0, page, pageSize };
    }
  }

  const where: Prisma.JenisIuranWhereInput = {
    AND: [
      { deletedAt: null },
      ...(scopeOr.length > 0 ? [{ OR: scopeOr }] : []),
      ...(options?.rtId ? [{ rtId: options.rtId }] : []),
      ...(options?.isAktif !== undefined ? [{ isAktif: options.isAktif }] : []),
      ...(search
        ? [
            {
              OR: [
                { kode: { contains: search, mode: "insensitive" as const } },
                { nama: { contains: search, mode: "insensitive" as const } },
              ],
            },
          ]
        : []),
    ],
  };

  const [total, rows] = await prisma.$transaction([
    prisma.jenisIuran.count({ where }),
    prisma.jenisIuran.findMany({
      where,
      select: {
        id: true,
        rtId: true,
        kode: true,
        nama: true,
        isAktif: true,
        createdAt: true,
        updatedAt: true,
        rt: { select: { id: true, nomor: true, rw: { select: { id: true, kode: true } } } },
        tarifIuran: {
          orderBy: [{ berlakuMulai: "desc" }],
          select: {
            id: true,
            namaKategori: true,
            nominal: true,
            berlakuMulai: true,
            berlakuSampai: true,
          },
        },
        _count: {
          select: { langgananIuran: { where: { status: "AKTIF" } } },
        },
      },
      orderBy: [{ kode: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const data = rows.map(({ tarifIuran, _count, ...item }) => ({
    ...item,
    tarifIuran: tarifIuran.map(serializeTarif),
    jumlahLanggananAktif: _count.langgananIuran,
  }));

  return { data, total, page, pageSize };
}