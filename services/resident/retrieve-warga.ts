import { Prisma } from "@/app/generated/prisma/client";
import { HubunganKeluarga, StatusKk, StatusWarga } from "@/app/generated/prisma/enums";
import { HEAD_FIRST_ORDER, maskNik, maskNoKkValue, NIK_REGEX } from "./_lib";
import { decryptNik, decryptNoKk, hashNik, hashNoKk } from "@/lib/nik-crypto";
import prisma from "@/lib/prisma";

type ScopeFilter = {
  isGlobal?: boolean;
  rwIds: string[];
  rtIds: string[];
  kkId: string | null;
};

export async function retrieveWarga(params: {
  rtId?: string;
  kkId?: string;
  status?: StatusWarga;
  kkStatus?: StatusKk;
  search?: string;
  page?: number;
  pageSize?: number;
  maskNik?: boolean;
  scope?: ScopeFilter;
}) {
  const page = Math.max(1, Math.floor(params?.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(params?.pageSize ?? 20)));
  const search = params?.search?.trim();
  const shouldMask = params?.maskNik ?? true;

  const scopeOr: Prisma.WargaWhereInput[] = [];
  if (params.scope && !params.scope.isGlobal) {
    if (params.scope.rwIds.length > 0) {
      scopeOr.push({ kartuKeluarga: { rt: { rwId: { in: params.scope.rwIds } } } });
    }
    if (params.scope.rtIds.length > 0) {
      scopeOr.push({ kartuKeluarga: { rtId: { in: params.scope.rtIds } } });
    }
    if (params.scope.kkId) {
      scopeOr.push({ kkId: params.scope.kkId });
    }

    if (scopeOr.length === 0) {
      return { data: [], total: 0, page, pageSize };
    }
  }

  const isSixteenDigits = Boolean(search && NIK_REGEX.test(search));

  const where: Prisma.WargaWhereInput = {
    AND: [
      { kartuKeluarga: { deletedAt: null } },
      ...(scopeOr.length > 0 ? [{ OR: scopeOr }] : []),
      ...(params?.rtId ? [{ kartuKeluarga: { rtId: params.rtId } }] : []),
      ...(params?.kkId ? [{ kkId: params.kkId }] : []),
      ...(params?.status ? [{ status: params.status }] : []),
      ...(params?.kkStatus ? [{ kartuKeluarga: { status: params.kkStatus } }] : []),
      ...(search
        ? [
            {
              OR: [
                { namaLengkap: { contains: search, mode: "insensitive" as const } },
                ...(isSixteenDigits
                  ? [
                      { nikHash: hashNik(search) },
                      { kartuKeluarga: { noKkHash: hashNoKk(search) } },
                    ]
                  : []),
              ],
            },
          ]
        : []),
    ],
  };

  const [total, rows] = await prisma.$transaction([
    prisma.warga.count({ where }),
    prisma.warga.findMany({
      where,
      select: {
        id: true,
        kkId: true,
        nikEnc: true,
        namaLengkap: true,
        jenisKelamin: true,
        tanggalLahir: true,
        hubunganKeluarga: true,
        status: true,
        statusSejak: true,
      },
      orderBy: { namaLengkap: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const data = rows.map(({ nikEnc, ...w }) => {
    const nik = decryptNik(nikEnc);
    return { ...w, nik: shouldMask ? maskNik(nik) : nik };
  });

  return { data, total, page, pageSize };
}

export async function retrieveWargaGroupedByKk(params: {
  rtId?: string;
  kkId?: string;
  status?: StatusWarga;
  kkStatus?: StatusKk;
  search?: string;
  page?: number;
  pageSize?: number;
  maskNik?: boolean;
  scope?: ScopeFilter;
}) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 20));
  const skip = (page - 1) * pageSize;
  const shouldMask = params.maskNik ?? true;
  const search = params.search?.trim() || undefined;

  const scope = params.scope;
  const scopeConditions: Prisma.KartuKeluargaWhereInput[] = [];
  if (scope && !scope.isGlobal) {
    if (scope.rwIds.length > 0) scopeConditions.push({ rt: { rwId: { in: scope.rwIds } } });
    if (scope.rtIds.length > 0) scopeConditions.push({ rtId: { in: scope.rtIds } });
    if (scope.kkId) scopeConditions.push({ id: scope.kkId });

    if (scopeConditions.length === 0) {
      return { data: [], total: 0, page, pageSize };
    }
  }

  const wargaFilter: Prisma.WargaWhereInput = {
    ...(params.status ? { status: params.status } : {}),
  };

  const isSixteenDigits = Boolean(search && NIK_REGEX.test(search));

  const kkWhere: Prisma.KartuKeluargaWhereInput = {
    AND: [
      { deletedAt: null },
      ...(scopeConditions.length > 0 ? [{ OR: scopeConditions }] : []),
      ...(params.rtId ? [{ rtId: params.rtId }] : []),
      ...(params.kkId ? [{ id: params.kkId }] : []),
      ...(params.kkStatus ? [{ status: params.kkStatus }] : []),
      ...(params.status ? [{ warga: { some: { status: params.status } } }] : []),
      ...(search
        ? [
            {
              OR: [
                ...(isSixteenDigits ? [{ noKkHash: hashNoKk(search) }] : []),
                { alamatJalan: { contains: search, mode: "insensitive" as const } },
                {
                  warga: {
                    some: {
                      namaLengkap: { contains: search, mode: "insensitive" as const },
                    },
                  },
                },
              ],
            },
          ]
        : []),
    ],
  };

  const [total, kkRows] = await prisma.$transaction([
    prisma.kartuKeluarga.count({ where: kkWhere }),
    prisma.kartuKeluarga.findMany({
      where: kkWhere,
      orderBy: [{ rt: { nomor: "asc" } }, { tanggalTerdaftar: "desc" }],
      skip,
      take: pageSize,
      select: {
        id: true,
        noKkEnc: true,
        alamatJalan: true,
        nomorRumah: true,
        status: true,
        rt: { select: { id: true, nomor: true, nama: true } },
        warga: {
          where: wargaFilter,
          orderBy: [{ namaLengkap: "asc" }],
          select: {
            id: true,
            kkId: true,
            nikEnc: true,
            namaLengkap: true,
            jenisKelamin: true,
            tanggalLahir: true,
            hubunganKeluarga: true,
            status: true,
            statusSejak: true,
          },
        },
      },
    }),
  ]);

  const data = kkRows.map((kk) => {
    const plainNoKk = decryptNoKk(kk.noKkEnc);
    const anggota = kk.warga
      .map((w) => {
        const plainNik = decryptNik(w.nikEnc);
        return {
          id: w.id,
          kkId: w.kkId,
          nik: shouldMask ? maskNik(plainNik) : plainNik,
          namaLengkap: w.namaLengkap,
          jenisKelamin: w.jenisKelamin,
          tanggalLahir: w.tanggalLahir,
          hubunganKeluarga: w.hubunganKeluarga,
          status: w.status,
          statusSejak: w.statusSejak,
        };
      })
      .sort(
        (a, b) =>
          (HEAD_FIRST_ORDER[a.hubunganKeluarga] ?? 99) -
          (HEAD_FIRST_ORDER[b.hubunganKeluarga] ?? 99)
      );

    const head =
      anggota.find((w) => w.hubunganKeluarga === HubunganKeluarga.KEPALA_KELUARGA) ?? null;

    return {
      kkId: kk.id,
      noKk: shouldMask ? maskNoKkValue(plainNoKk) : plainNoKk,
      alamatJalan: kk.alamatJalan,
      nomorRumah: kk.nomorRumah,
      rt: kk.rt,
      statusKk: kk.status,
      kepalaKeluarga: head ? { id: head.id, namaLengkap: head.namaLengkap } : null,
      jumlahAnggota: anggota.length,
      anggota,
    };
  });

  return { data, total, page, pageSize };
}