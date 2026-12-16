import { Prisma } from "@/app/generated/prisma/client";
import { StatusKk } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { decryptNoKk, hashNoKk } from "@/lib/nik-crypto";
import { maskNoKk, STATUS_WARGA_AKTIF } from "./_lib";

type KkScopeFilter = {
  isGlobal?: boolean;
  rwIds: string[];
  rtIds: string[];
  kkId: string | null;
};

export async function retrieveKartuKeluarga(options?: {
  rtId?: string;
  status?: StatusKk;
  search?: string;
  page?: number;
  pageSize?: number;
  maskNoKk?: boolean;
  includeDeleted?: boolean;
  scope?: KkScopeFilter;
}) {
  const page = Math.max(1, Math.floor(options?.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(options?.pageSize ?? 20)));
  const search = options?.search?.trim();
  const shouldMask = options?.maskNoKk ?? true;

  const scopeOr: Prisma.KartuKeluargaWhereInput[] = [];
  if (options?.scope && !options.scope.isGlobal) {
    if (options.scope.rwIds.length > 0) {
      scopeOr.push({ rt: { rwId: { in: options.scope.rwIds } } });
    }
    if (options.scope.rtIds.length > 0) {
      scopeOr.push({ rtId: { in: options.scope.rtIds } });
    }
    if (options.scope.kkId) {
      scopeOr.push({ id: options.scope.kkId });
    }

    // Tidak ada wilayah/KK yang diizinkan -> langsung kembalikan kosong (hindari error UUID "__none__")
    if (scopeOr.length === 0) {
      return { data: [], total: 0, page, pageSize };
    }
  }

  const isFullNoKk = Boolean(search && /^\d{16}$/.test(search));

  const where: Prisma.KartuKeluargaWhereInput = {
    AND: [
      ...(options?.includeDeleted ? [] : [{ deletedAt: null }]),
      ...(scopeOr.length > 0 ? [{ OR: scopeOr }] : []),
      ...(options?.rtId ? [{ rtId: options.rtId }] : []),
      ...(options?.status ? [{ status: options.status }] : []),
      ...(search
        ? [
            {
              OR: [
                ...(isFullNoKk ? [{ noKkHash: hashNoKk(search) }] : []),
                { alamatJalan: { contains: search, mode: "insensitive" as const } },
                {
                  warga: {
                    some: {
                      namaLengkap: { contains: search, mode: "insensitive" as const },
                      hubunganKeluarga: "KEPALA_KELUARGA" as const,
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
    prisma.kartuKeluarga.count({ where }),
    prisma.kartuKeluarga.findMany({
      where,
      select: {
        id: true,
        rtId: true,
        noKkEnc: true,
        alamatJalan: true,
        blok: true,
        nomorRumah: true,
        kodePos: true,
        status: true,
        tanggalTerdaftar: true,
        rt: { select: { nomor: true, rw: { select: { kode: true } } } },
        warga: {
          where: { hubunganKeluarga: "KEPALA_KELUARGA" },
          select: { id: true, namaLengkap: true },
          take: 1,
        },
        _count: { select: { warga: { where: { status: { in: STATUS_WARGA_AKTIF } } } } },
      },
      orderBy: { tanggalTerdaftar: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const data = rows.map(({ warga, _count, noKkEnc, ...kk }) => {
    const plainNoKk = decryptNoKk(noKkEnc);
    return {
      ...kk,
      noKk: shouldMask ? maskNoKk(plainNoKk) : plainNoKk,
      kepalaKeluarga: warga[0] ?? null,
      jumlahJiwa: _count.warga,
    };
  });

  return { data, total, page, pageSize };
}