import { decryptNoKk } from "@/lib/nik-crypto";
import prisma from "@/lib/prisma";
import { maskNoKk } from "@/services/civil-registry/_lib";
import { normalizeUuid } from "../_lib";

export async function retrievePaymentById(
  id: string,
  options?: { maskNoKk?: boolean }
) {
  const paymentId = normalizeUuid(id, "PAYMENT_ID_REQUIRED");
  const shouldMask = options?.maskNoKk ?? true;

  const row = await prisma.pembayaran.findFirst({
    where: {
      id: paymentId,
      kartuKeluarga: { deletedAt: null },
    },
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
          rt: { select: { id: true, nomor: true, rwId: true } },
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
          transactionId: true,
          paymentType: true,
          grossAmount: true,
          transactionStatus: true,
          fraudStatus: true,
          qrString: true,
          qrUrl: true,
          expiryTime: true,
          settlementTime: true,
        },
      },
      transaksiKas: {
        select: {
          id: true,
          tanggal: true,
          nominal: true,
          deskripsi: true,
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
  });

  if (!row) throw new Error("PAYMENT_NOT_FOUND");

  const {
    totalBayar,
    biayaLayanan,
    kartuKeluarga,
    midtrans,
    transaksiKas,
    pembayaranTagihan,
    ...rest
  } = row;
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
      rt: { id: kartuKeluarga.rt.id, nomor: kartuKeluarga.rt.nomor },
      kepalaKeluarga: kartuKeluarga.warga[0] ?? null,
    },
    midtrans: midtrans
      ? {
          ...midtrans,
          grossAmount: Number(midtrans.grossAmount),
        }
      : null,
    transaksiKas: transaksiKas
      ? {
          ...transaksiKas,
          nominal: Number(transaksiKas.nominal),
        }
      : null,
    items: pembayaranTagihan.map((pt) => ({
      tagihanId: pt.tagihan.id,
      periode: pt.tagihan.periode,
      jenisIuran: pt.tagihan.jenisIuran,
      nominalDialokasikan: Number(pt.nominalDialokasikan),
    })),
  };
}