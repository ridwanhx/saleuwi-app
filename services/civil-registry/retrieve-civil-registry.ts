import { Prisma } from "@/app/generated/prisma/client";
import { StatusKk } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { maskNoKk, STATUS_WARGA_AKTIF } from "./_lib";

export async function retrieveKartuKeluarga(options?: {
  rtId?: string;
  status?: StatusKk;
  search?: string; // no. KK, alamat, atau nama kepala keluarga
  page?: number;
  pageSize?: number;
  maskNoKk?: boolean; // default true
}) {
  const page = Math.max(1, Math.floor(options?.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(options?.pageSize ?? 20)));
  const search = options?.search?.trim();
  const shouldMask = options?.maskNoKk ?? true;

  const where: Prisma.KartuKeluargaWhereInput = {
    ...(options?.rtId ? { rtId: options.rtId } : {}),
    ...(options?.status ? { status: options.status } : {}),
    ...(search
      ? {
          OR: [
            { noKk: { contains: search } },
            { alamatJalan: { contains: search, mode: "insensitive" } },
            {
              warga: {
                some: {
                  namaLengkap: { contains: search, mode: "insensitive" },
                  hubunganKeluarga: "KEPALA_KELUARGA",
                },
              },
            },
          ],
        }
      : {}),
  };

  const [total, rows] = await prisma.$transaction([
    prisma.kartuKeluarga.count({ where }),
    prisma.kartuKeluarga.findMany({
      where,
      select: {
        id: true,
        rtId: true,
        noKk: true,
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

  const data = rows.map(({ warga, _count, noKk, ...kk }) => ({
    ...kk,
    noKk: shouldMask ? maskNoKk(noKk) : noKk,
    kepalaKeluarga: warga[0] ?? null,
    jumlahJiwa: _count.warga,
  }));

  return { data, total, page, pageSize };
}