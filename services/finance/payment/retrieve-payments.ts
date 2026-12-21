import { Prisma } from "@/app/generated/prisma/client";
import { MetodePembayaran, StatusPembayaran } from "@/app/generated/prisma/enums";
import { decryptNoKk } from "@/lib/nik-crypto";
import prisma from "@/lib/prisma";
import { maskNoKk } from "@/services/civil-registry/_lib";
import { normalizePeriode, type FinanceScopeFilter } from "../_lib";
import { expireOverdueMidtransPayments } from "./expire-overdue-payments";

export async function retrievePayments(options?: {
  scope?: FinanceScopeFilter;
  rtId?: string;
  kkId?: string;
  status?: StatusPembayaran;
  metode?: MetodePembayaran;
  periode?: string;
  search?: string;
  maskNoKk?: boolean;
  page?: number;
  pageSize?: number;
}) {
  await expireOverdueMidtransPayments();

  const page = Math.max(1, Math.floor(options?.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(options?.pageSize ?? 20)));
  const shouldMask = options?.maskNoKk ?? true;

  const periodeDate = options?.periode ? normalizePeriode(options.periode) : undefined;
  const search = options?.search?.trim() || undefined;

  const scopeOr: Prisma.PembayaranWhereInput[] = [];
  if (options?.scope && !options.scope.isGlobal) {
    if (options.scope.rwIds.length > 0) {
      scopeOr.push({ kartuKeluarga: { rt: { rwId: { in: options.scope.rwIds } } } });
    }
    if (options.scope.rtIds.length > 0) {
      scopeOr.push({ kartuKeluarga: { rtId: { in: options.scope.rtIds } } });
    }
    if (options.scope.kkId) scopeOr.push({ kkId: options.scope.kkId });
    if (scopeOr.length === 0) return { data: [], total: 0, page, pageSize };
  }

  const where: Prisma.PembayaranWhereInput = {
    AND: [
      { kartuKeluarga: { deletedAt: null } },
      ...(scopeOr.length > 0 ? [{ OR: scopeOr }] : []),
      ...(options?.rtId ? [{ kartuKeluarga: { rtId: options.rtId } }] : []),
      ...(options?.kkId ? [{ kkId: options.kkId }] : []),
      ...(options?.status ? [{ status: options.status }] : []),
      ...(options?.metode ? [{ metode: options.metode }] : []),
      ...(periodeDate
        ? [{ pembayaranTagihan: { some: { tagihan: { periode: periodeDate } } } }]
        : []),
      ...(search
        ? [
            {
              OR: [
                {
                  midtrans: {
                    orderId: { contains: search, mode: "insensitive" as const },
                  },
                },
                {
                  kartuKeluarga: {
                    warga: {
                      some: {
                        hubunganKeluarga: "KEPALA_KELUARGA" as const,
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

  const [total, rows] = await Promise.all([
    prisma.pembayaran.count({ where }),
    prisma.pembayaran.findMany({
      where,
      select: {
        id: true,
        kkId: true,
        metode: true,
        status: true,
        totalBayar: true,
        biayaLayanan: true,
        dibayarPada: true,
        diverifikasiPada: true,
        catatanVerifikasi: true,
        createdAt: true,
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
        manual: {
          select: {
            berkasId: true,
            bankPengirim: true,
            namaPengirim: true,
            tanggalTransfer: true,
            berkas: { select: { id: true, namaAsli: true, mimeType: true } },
          },
        },
        midtrans: {
          select: {
            orderId: true,
            qrUrl: true,
            expiryTime: true,
          },
        },
        pembayaranTagihan: {
          select: {
            nominalDialokasikan: true,
            tagihan: {
              select: {
                id: true,
                periode: true,
                jenisIuran: { select: { kode: true, nama: true } },
              },
            },
          },
        },
      },
      orderBy: [{ createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const data = rows.map(
    ({ totalBayar, biayaLayanan, kartuKeluarga, pembayaranTagihan, ...rest }) => {
      const plainNoKk = decryptNoKk(kartuKeluarga.noKkEnc);
      return {
        ...rest,
        totalBayar: Number(totalBayar),
        biayaLayanan: Number(biayaLayanan),
        kartuKeluarga: {
          id: kartuKeluarga.id,
          noKk: shouldMask ? maskNoKk(plainNoKk) : plainNoKk,
          alamatJalan: kartuKeluarga.alamatJalan,
          nomorRumah: kartuKeluarga.nomorRumah,
          rt: kartuKeluarga.rt,
          kepalaKeluarga: kartuKeluarga.warga[0] ?? null,
        },
        items: pembayaranTagihan.map((pt) => ({
          tagihanId: pt.tagihan.id,
          periode: pt.tagihan.periode,
          jenisIuran: pt.tagihan.jenisIuran,
          nominalDialokasikan: Number(pt.nominalDialokasikan),
        })),
      };
    }
  );

  return { data, total, page, pageSize };
}