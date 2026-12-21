import { Prisma } from "@/app/generated/prisma/client";
import { decryptNoKk } from "@/lib/nik-crypto";
import prisma from "@/lib/prisma";
import { maskNoKk } from "@/services/civil-registry/_lib";
import { normalizeUuid, type FinanceScopeFilter } from "../_lib";

export async function retrieveTagihanById(
  id: string,
  options?: {
    scope?: FinanceScopeFilter;
    maskNoKk?: boolean;
  }
) {
  const billId = normalizeUuid(id, "TAGIHAN_ID_REQUIRED");
  const shouldMask = options?.maskNoKk ?? true;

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
    if (scopeOr.length === 0) return null;
  }

  const row = await prisma.tagihan.findFirst({
    where: {
      AND: [
        { id: billId },
        { kartuKeluarga: { deletedAt: null } },
        ...(scopeOr.length > 0 ? [{ OR: scopeOr }] : []),
      ],
    },
    select: {
      id: true,
      kkId: true,
      jenisIuranId: true,
      langgananId: true,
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
      langganan: {
        select: {
          id: true,
          status: true,
          tanggalMulai: true,
          tanggalBerhenti: true,
          alasanBerhenti: true,
          tarifIuran: {
            select: { id: true, namaKategori: true, nominal: true },
          },
        },
      },
      pembayaranTagihan: {
        orderBy: { pembayaran: { createdAt: "desc" } },
        select: {
          nominalDialokasikan: true,
          pembayaran: {
            select: {
              id: true,
              metode: true,
              status: true,
              totalBayar: true,
              dibayarPada: true,
              createdAt: true,
              catatanVerifikasi: true,
            },
          },
        },
      },
    },
  });

  if (!row) return null;

  const plainNoKk = decryptNoKk(row.kartuKeluarga.noKkEnc);

  return {
    id: row.id,
    kkId: row.kkId,
    jenisIuranId: row.jenisIuranId,
    langgananId: row.langgananId,
    periode: row.periode,
    nominal: Number(row.nominal),
    jatuhTempo: row.jatuhTempo,
    status: row.status,
    lunasPada: row.lunasPada,
    dihentikanPada: row.dihentikanPada,
    alasanHenti: row.alasanHenti,
    jenisIuran: row.jenisIuran,
    kartuKeluarga: {
      id: row.kartuKeluarga.id,
      noKk: shouldMask ? maskNoKk(plainNoKk) : plainNoKk,
      alamatJalan: row.kartuKeluarga.alamatJalan,
      nomorRumah: row.kartuKeluarga.nomorRumah,
      rt: row.kartuKeluarga.rt,
      kepalaKeluarga: row.kartuKeluarga.warga[0] ?? null,
    },
    langganan: row.langganan
      ? {
          id: row.langganan.id,
          status: row.langganan.status,
          tanggalMulai: row.langganan.tanggalMulai,
          tanggalBerhenti: row.langganan.tanggalBerhenti,
          alasanBerhenti: row.langganan.alasanBerhenti,
          tarifIuran: {
            id: row.langganan.tarifIuran.id,
            namaKategori: row.langganan.tarifIuran.namaKategori,
            nominal: Number(row.langganan.tarifIuran.nominal),
          },
        }
      : null,
    pembayaran: row.pembayaranTagihan.map((pt) => ({
      nominalDialokasikan: Number(pt.nominalDialokasikan),
      id: pt.pembayaran.id,
      metode: pt.pembayaran.metode,
      status: pt.pembayaran.status,
      totalBayar: Number(pt.pembayaran.totalBayar),
      dibayarPada: pt.pembayaran.dibayarPada,
      createdAt: pt.pembayaran.createdAt,
      catatanVerifikasi: pt.pembayaran.catatanVerifikasi,
    })),
  };
}