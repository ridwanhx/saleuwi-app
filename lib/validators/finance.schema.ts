import { AlasanBerhentiLangganan } from "@/app/generated/prisma/enums";
import { z } from "zod";

export const createJenisIuranSchema = z.object({
  rtId: z.string({ message: "RT wajib dipilih" }).uuid("Format rtId tidak valid"),
  kode: z
    .string({ message: "Kode iuran wajib diisi" })
    .trim()
    .regex(/^[A-Za-z0-9_-]{2,20}$/, "Kode iuran 2-20 karakter (huruf, angka, _, -)"),
  nama: z
    .string({ message: "Nama iuran wajib diisi" })
    .trim()
    .min(1, "Nama iuran wajib diisi")
    .max(100, "Nama iuran maksimal 100 karakter"),
  isAktif: z.boolean().optional(),
  tarifAwal: z
    .object({
      namaKategori: z
        .string({ message: "Nama kategori tarif wajib diisi" })
        .trim()
        .min(1, "Nama kategori tarif wajib diisi")
        .max(60, "Nama kategori maksimal 60 karakter"),
      nominal: z
        .number({ message: "Nominal tarif harus berupa angka" })
        .int("Nominal harus bilangan bulat Rupiah")
        .min(0, "Nominal tidak boleh negatif"),
      berlakuMulai: z
        .string({ message: "Tanggal mulai berlaku wajib diisi" })
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
      berlakuSampai: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD")
        .nullable()
        .optional(),
    })
    .optional(),
});

export const updateJenisIuranSchema = z
  .object({
    kode: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9_-]{2,20}$/, "Kode iuran 2-20 karakter (huruf, angka, _, -)")
      .optional(),
    nama: z
      .string()
      .trim()
      .min(1, "Nama iuran tidak boleh kosong")
      .max(100, "Nama iuran maksimal 100 karakter")
      .optional(),
    isAktif: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.kode !== undefined ||
      data.nama !== undefined ||
      data.isAktif !== undefined,
    { message: "Minimal satu field harus diisi untuk pembaruan" }
  );

export const addTarifIuranSchema = z.object({
  namaKategori: z
    .string({ message: "Nama kategori tarif wajib diisi" })
    .trim()
    .min(1, "Nama kategori tarif wajib diisi")
    .max(60, "Nama kategori maksimal 60 karakter"),
  nominal: z
    .number({ message: "Nominal tarif harus berupa angka" })
    .int("Nominal harus bilangan bulat Rupiah")
    .min(0, "Nominal tidak boleh negatif"),
  berlakuMulai: z
    .string({ message: "Tanggal mulai berlaku wajib diisi" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  berlakuSampai: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD")
    .nullable()
    .optional(),
});

export const closeTarifIuranSchema = z.object({
  berlakuSampai: z
    .string({ message: "Tanggal berakhir tarif wajib diisi" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
});

export const subscribeDuesSchema = z.object({
  kkId: z.string({ message: "KK wajib dipilih" }).uuid("Format kkId tidak valid"),
  jenisIuranId: z
    .string({ message: "Jenis iuran wajib dipilih" })
    .uuid("Format jenisIuranId tidak valid"),
  tarifIuranId: z
    .string({ message: "Tarif iuran wajib dipilih" })
    .uuid("Format tarifIuranId tidak valid"),
  tanggalMulai: z
    .string({ message: "Tanggal mulai wajib diisi" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
});

export const stopSubscriptionSchema = z.object({
  tanggalBerhenti: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD")
    .optional(),
  alasan: z.nativeEnum(AlasanBerhentiLangganan).optional(),
});

export const generateMonthlyBillsSchema = z.object({
  rtId: z.string({ message: "RT wajib dipilih" }).uuid("Format rtId tidak valid"),
  periode: z
    .string({ message: "Periode wajib diisi" })
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Format periode harus YYYY-MM"),
  jatuhTempo: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD")
    .optional(),
  jenisIuranId: z.string().uuid("Format jenisIuranId tidak valid").optional(),
});