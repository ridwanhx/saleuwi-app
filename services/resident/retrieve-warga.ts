import { Prisma } from "@/app/generated/prisma/client";
import { StatusWarga } from "@/app/generated/prisma/enums";
import { maskNik, NIK_REGEX } from "./_lib";
import { decryptNik, hashNik } from "@/lib/nik-crypto";
import prisma from "@/lib/prisma";

type ScopeFilter = {
  rwIds: string[];
  rtIds: string[];
  kkId: string | null;
};

export async function retrieveWarga(
  params: {
    rtId?: string;
    kkId?: string;
    status?: StatusWarga;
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
  if (params.scope) {
    if (params.scope.rwIds.length > 0) {
      scopeOr.push({ kartuKeluarga: { rt: { rwId: { in: params.scope.rwIds } } } });
    }
    if (params.scope.rtIds.length > 0) {
      scopeOr.push({ kartuKeluarga: { rtId: { in: params.scope.rtIds } } });
    }
    if (params.scope.kkId) {
      scopeOr.push({ kkId: params.scope.kkId });
    }
  }

  // Jika scope diberikan tapi tidak ada satu pun wilayah/KK yang cocok, paksa hasil kosong
const scopeWhere: Prisma.WargaWhereInput = params.scope
  ? scopeOr.length > 0
    ? { OR: scopeOr }
    : { id: "__none__" }
  : {};

  const where: Prisma.WargaWhereInput = {
    ...(params?.rtId ? { kartuKeluarga: { rtId: params.rtId } } : {}),
    ...(params?.kkId ? { kkId: params.kkId } : {}),
    ...(params?.status ? { status: params.status } : {}),
    ...(search
      ? {
          AND: [
            scopeWhere,
            { namaLengkap: { contains: search, mode: "insensitive" } },
            { kartuKeluarga: { noKk: { contains: search } } },
            // NIK terenkripsi: dicari lewat hash, jadi hanya exact match
            ...(NIK_REGEX.test(search) ? [{ nikHash: hashNik(search) }] : []),
          ],
        }
      : {}),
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