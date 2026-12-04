import { Prisma } from "@/app/generated/prisma/client";
import { StatusWarga } from "@/app/generated/prisma/enums";
import { maskNik, NIK_REGEX } from "./_lib";
import { decryptNik, hashNik } from "@/lib/nik-crypto";
import prisma from "@/lib/prisma";

export async function retrieveWarga(options?: {
  rtId?: string;
  kkId?: string;
  status?: StatusWarga;
  search?: string; // nama, NIK (16 digit, exact), atau no. KK
  page?: number;
  pageSize?: number;
  maskNik?: boolean; // default true
}) {
  const page = Math.max(1, Math.floor(options?.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(options?.pageSize ?? 20)));
  const search = options?.search?.trim();
  const shouldMask = options?.maskNik ?? true;

  const where: Prisma.WargaWhereInput = {
    ...(options?.rtId ? { kartuKeluarga: { rtId: options.rtId } } : {}),
    ...(options?.kkId ? { kkId: options.kkId } : {}),
    ...(options?.status ? { status: options.status } : {}),
    ...(search
      ? {
          OR: [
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