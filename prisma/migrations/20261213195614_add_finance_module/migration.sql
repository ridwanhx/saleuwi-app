-- CreateEnum
CREATE TYPE "status_langganan" AS ENUM ('AKTIF', 'BERHENTI');

-- CreateEnum
CREATE TYPE "alasan_berhenti_langganan" AS ENUM ('WARGA_PINDAH', 'WARGA_MENINGGAL', 'KK_NONAKTIF', 'MANUAL');

-- CreateEnum
CREATE TYPE "status_tagihan" AS ENUM ('BELUM_BAYAR', 'MENUNGGU_VERIFIKASI', 'LUNAS', 'DIBATALKAN', 'DIHENTIKAN');

-- CreateEnum
CREATE TYPE "metode_pembayaran" AS ENUM ('QRIS_MIDTRANS', 'TRANSFER_MANUAL', 'TUNAI');

-- CreateEnum
CREATE TYPE "status_pembayaran" AS ENUM ('PENDING', 'BERHASIL', 'GAGAL', 'KEDALUWARSA', 'DIBATALKAN');

-- CreateEnum
CREATE TYPE "arah_transaksi" AS ENUM ('MASUK', 'KELUAR');

-- CreateEnum
CREATE TYPE "status_laporan" AS ENUM ('DRAFT', 'FINAL', 'DIPUBLIKASIKAN');

-- CreateTable
CREATE TABLE "jenis_iuran" (
    "id" UUID NOT NULL,
    "rt_id" UUID NOT NULL,
    "kode" VARCHAR(20) NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "is_aktif" BOOLEAN NOT NULL DEFAULT true,
    "deleted_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "jenis_iuran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tarif_iuran" (
    "id" UUID NOT NULL,
    "jenis_iuran_id" UUID NOT NULL,
    "nama_kategori" VARCHAR(60) NOT NULL,
    "nominal" BIGINT NOT NULL,
    "berlaku_mulai" DATE NOT NULL,
    "berlaku_sampai" DATE,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "tarif_iuran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "langganan_iuran" (
    "id" UUID NOT NULL,
    "kk_id" UUID NOT NULL,
    "jenis_iuran_id" UUID NOT NULL,
    "tarif_iuran_id" UUID NOT NULL,
    "tanggal_mulai" DATE NOT NULL,
    "tanggal_berhenti" DATE,
    "status" "status_langganan" NOT NULL DEFAULT 'AKTIF',
    "alasan_berhenti" "alasan_berhenti_langganan",
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "langganan_iuran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tagihan" (
    "id" UUID NOT NULL,
    "kk_id" UUID NOT NULL,
    "jenis_iuran_id" UUID NOT NULL,
    "langganan_id" UUID,
    "periode" DATE NOT NULL,
    "nominal" BIGINT NOT NULL,
    "jatuh_tempo" DATE NOT NULL,
    "status" "status_tagihan" NOT NULL DEFAULT 'BELUM_BAYAR',
    "lunas_pada" TIMESTAMPTZ,
    "dihentikan_pada" TIMESTAMPTZ,
    "alasan_henti" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "tagihan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pembayaran" (
    "id" UUID NOT NULL,
    "kk_id" UUID NOT NULL,
    "metode" "metode_pembayaran" NOT NULL,
    "status" "status_pembayaran" NOT NULL DEFAULT 'PENDING',
    "total_bayar" BIGINT NOT NULL,
    "biaya_layanan" BIGINT NOT NULL DEFAULT 0,
    "diajukan_oleh" UUID NOT NULL,
    "dibayar_pada" TIMESTAMPTZ,
    "diverifikasi_oleh" UUID,
    "diverifikasi_pada" TIMESTAMPTZ,
    "catatan_verifikasi" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "pembayaran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pembayaran_tagihan" (
    "pembayaran_id" UUID NOT NULL,
    "tagihan_id" UUID NOT NULL,
    "nominal_dialokasikan" BIGINT NOT NULL,

    CONSTRAINT "pembayaran_tagihan_pkey" PRIMARY KEY ("pembayaran_id","tagihan_id")
);

-- CreateTable
CREATE TABLE "pembayaran_midtrans" (
    "pembayaran_id" UUID NOT NULL,
    "order_id" VARCHAR(64) NOT NULL,
    "transaction_id" VARCHAR(64),
    "payment_type" VARCHAR(30) NOT NULL DEFAULT 'qris',
    "gross_amount" BIGINT NOT NULL,
    "transaction_status" VARCHAR(30) NOT NULL,
    "fraud_status" VARCHAR(20),
    "qr_string" TEXT,
    "qr_url" TEXT,
    "expiry_time" TIMESTAMPTZ NOT NULL,
    "settlement_time" TIMESTAMPTZ,
    "respons_terakhir" JSONB,

    CONSTRAINT "pembayaran_midtrans_pkey" PRIMARY KEY ("pembayaran_id")
);

-- CreateTable
CREATE TABLE "midtrans_notifikasi_log" (
    "id" UUID NOT NULL,
    "order_id" VARCHAR(64) NOT NULL,
    "status_code" VARCHAR(10) NOT NULL,
    "transaction_status" VARCHAR(30) NOT NULL,
    "signature_valid" BOOLEAN NOT NULL,
    "payload" JSONB NOT NULL,
    "diterima_pada" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diproses_pada" TIMESTAMPTZ,
    "hasil" VARCHAR(30) NOT NULL,

    CONSTRAINT "midtrans_notifikasi_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pembayaran_manual" (
    "pembayaran_id" UUID NOT NULL,
    "berkas_id" UUID NOT NULL,
    "bank_pengirim" VARCHAR(60),
    "nama_pengirim" VARCHAR(100),
    "tanggal_transfer" DATE NOT NULL,

    CONSTRAINT "pembayaran_manual_pkey" PRIMARY KEY ("pembayaran_id")
);

-- CreateTable
CREATE TABLE "kategori_transaksi" (
    "id" UUID NOT NULL,
    "rt_id" UUID,
    "kode" VARCHAR(30) NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "arah" "arah_transaksi" NOT NULL,
    "parent_id" UUID,

    CONSTRAINT "kategori_transaksi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transaksi_kas" (
    "id" UUID NOT NULL,
    "rt_id" UUID NOT NULL,
    "tanggal" DATE NOT NULL,
    "kategori_id" UUID NOT NULL,
    "nominal" BIGINT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "pihak_terkait" VARCHAR(150),
    "pembayaran_id" UUID,
    "berkas_id" UUID,
    "koreksi_dari_id" UUID,
    "dicatat_oleh" UUID NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transaksi_kas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "laporan_keuangan_bulanan" (
    "id" UUID NOT NULL,
    "rt_id" UUID NOT NULL,
    "periode" DATE NOT NULL,
    "saldo_awal" BIGINT NOT NULL,
    "total_masuk" BIGINT NOT NULL,
    "total_keluar" BIGINT NOT NULL,
    "saldo_akhir" BIGINT NOT NULL,
    "status" "status_laporan" NOT NULL DEFAULT 'DRAFT',
    "dihasilkan_oleh" UUID NOT NULL,
    "dipublikasikan_pada" TIMESTAMPTZ,
    "berkas_id" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "laporan_keuangan_bulanan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "jenis_iuran_rt_id_kode_key" ON "jenis_iuran"("rt_id", "kode");

-- CreateIndex
CREATE UNIQUE INDEX "tarif_iuran_id_jenis_iuran_id_key" ON "tarif_iuran"("id", "jenis_iuran_id");

-- CreateIndex
CREATE INDEX "langganan_iuran_kk_id_status_idx" ON "langganan_iuran"("kk_id", "status");

-- CreateIndex
CREATE INDEX "tagihan_kk_id_status_idx" ON "tagihan"("kk_id", "status");

-- CreateIndex
CREATE INDEX "tagihan_status_jatuh_tempo_idx" ON "tagihan"("status", "jatuh_tempo");

-- CreateIndex
CREATE UNIQUE INDEX "tagihan_kk_id_jenis_iuran_id_periode_key" ON "tagihan"("kk_id", "jenis_iuran_id", "periode");

-- CreateIndex
CREATE INDEX "pembayaran_kk_id_created_at_idx" ON "pembayaran"("kk_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "pembayaran_status_idx" ON "pembayaran"("status");

-- CreateIndex
CREATE UNIQUE INDEX "pembayaran_midtrans_order_id_key" ON "pembayaran_midtrans"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "pembayaran_midtrans_transaction_id_key" ON "pembayaran_midtrans"("transaction_id");

-- CreateIndex
CREATE INDEX "midtrans_notifikasi_log_order_id_idx" ON "midtrans_notifikasi_log"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "midtrans_notifikasi_log_order_id_status_code_transaction_st_key" ON "midtrans_notifikasi_log"("order_id", "status_code", "transaction_status");

-- CreateIndex
CREATE UNIQUE INDEX "kategori_transaksi_rt_id_kode_key" ON "kategori_transaksi"("rt_id", "kode");

-- CreateIndex
CREATE UNIQUE INDEX "transaksi_kas_pembayaran_id_key" ON "transaksi_kas"("pembayaran_id");

-- CreateIndex
CREATE INDEX "transaksi_kas_rt_id_tanggal_idx" ON "transaksi_kas"("rt_id", "tanggal");

-- CreateIndex
CREATE INDEX "transaksi_kas_kategori_id_idx" ON "transaksi_kas"("kategori_id");

-- CreateIndex
CREATE UNIQUE INDEX "laporan_keuangan_bulanan_rt_id_periode_key" ON "laporan_keuangan_bulanan"("rt_id", "periode");

-- AddForeignKey
ALTER TABLE "jenis_iuran" ADD CONSTRAINT "jenis_iuran_rt_id_fkey" FOREIGN KEY ("rt_id") REFERENCES "rt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tarif_iuran" ADD CONSTRAINT "tarif_iuran_jenis_iuran_id_fkey" FOREIGN KEY ("jenis_iuran_id") REFERENCES "jenis_iuran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "langganan_iuran" ADD CONSTRAINT "langganan_iuran_kk_id_fkey" FOREIGN KEY ("kk_id") REFERENCES "kartu_keluarga"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "langganan_iuran" ADD CONSTRAINT "langganan_iuran_jenis_iuran_id_fkey" FOREIGN KEY ("jenis_iuran_id") REFERENCES "jenis_iuran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "langganan_iuran" ADD CONSTRAINT "langganan_iuran_tarif_iuran_id_jenis_iuran_id_fkey" FOREIGN KEY ("tarif_iuran_id", "jenis_iuran_id") REFERENCES "tarif_iuran"("id", "jenis_iuran_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tagihan" ADD CONSTRAINT "tagihan_kk_id_fkey" FOREIGN KEY ("kk_id") REFERENCES "kartu_keluarga"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tagihan" ADD CONSTRAINT "tagihan_jenis_iuran_id_fkey" FOREIGN KEY ("jenis_iuran_id") REFERENCES "jenis_iuran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tagihan" ADD CONSTRAINT "tagihan_langganan_id_fkey" FOREIGN KEY ("langganan_id") REFERENCES "langganan_iuran"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_kk_id_fkey" FOREIGN KEY ("kk_id") REFERENCES "kartu_keluarga"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_diajukan_oleh_fkey" FOREIGN KEY ("diajukan_oleh") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_diverifikasi_oleh_fkey" FOREIGN KEY ("diverifikasi_oleh") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran_tagihan" ADD CONSTRAINT "pembayaran_tagihan_pembayaran_id_fkey" FOREIGN KEY ("pembayaran_id") REFERENCES "pembayaran"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran_tagihan" ADD CONSTRAINT "pembayaran_tagihan_tagihan_id_fkey" FOREIGN KEY ("tagihan_id") REFERENCES "tagihan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran_midtrans" ADD CONSTRAINT "pembayaran_midtrans_pembayaran_id_fkey" FOREIGN KEY ("pembayaran_id") REFERENCES "pembayaran"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran_manual" ADD CONSTRAINT "pembayaran_manual_pembayaran_id_fkey" FOREIGN KEY ("pembayaran_id") REFERENCES "pembayaran"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran_manual" ADD CONSTRAINT "pembayaran_manual_berkas_id_fkey" FOREIGN KEY ("berkas_id") REFERENCES "berkas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kategori_transaksi" ADD CONSTRAINT "kategori_transaksi_rt_id_fkey" FOREIGN KEY ("rt_id") REFERENCES "rt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kategori_transaksi" ADD CONSTRAINT "kategori_transaksi_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "kategori_transaksi"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaksi_kas" ADD CONSTRAINT "transaksi_kas_rt_id_fkey" FOREIGN KEY ("rt_id") REFERENCES "rt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaksi_kas" ADD CONSTRAINT "transaksi_kas_kategori_id_fkey" FOREIGN KEY ("kategori_id") REFERENCES "kategori_transaksi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaksi_kas" ADD CONSTRAINT "transaksi_kas_pembayaran_id_fkey" FOREIGN KEY ("pembayaran_id") REFERENCES "pembayaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaksi_kas" ADD CONSTRAINT "transaksi_kas_berkas_id_fkey" FOREIGN KEY ("berkas_id") REFERENCES "berkas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaksi_kas" ADD CONSTRAINT "transaksi_kas_koreksi_dari_id_fkey" FOREIGN KEY ("koreksi_dari_id") REFERENCES "transaksi_kas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaksi_kas" ADD CONSTRAINT "transaksi_kas_dicatat_oleh_fkey" FOREIGN KEY ("dicatat_oleh") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laporan_keuangan_bulanan" ADD CONSTRAINT "laporan_keuangan_bulanan_rt_id_fkey" FOREIGN KEY ("rt_id") REFERENCES "rt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laporan_keuangan_bulanan" ADD CONSTRAINT "laporan_keuangan_bulanan_dihasilkan_oleh_fkey" FOREIGN KEY ("dihasilkan_oleh") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laporan_keuangan_bulanan" ADD CONSTRAINT "laporan_keuangan_bulanan_berkas_id_fkey" FOREIGN KEY ("berkas_id") REFERENCES "berkas"("id") ON DELETE SET NULL ON UPDATE CASCADE;


CREATE UNIQUE INDEX uq_langganan_aktif
  ON langganan_iuran (kk_id, jenis_iuran_id)
  WHERE status = 'AKTIF';

ALTER TABLE tagihan
  ADD CONSTRAINT ck_tagihan_periode_tgl1 CHECK (date_part('day', periode) = 1),
  ADD CONSTRAINT ck_tagihan_nominal_pos CHECK (nominal > 0);

ALTER TABLE transaksi_kas
  ADD CONSTRAINT ck_transaksi_kas_nominal_pos CHECK (nominal > 0);

ALTER TABLE laporan_keuangan_bulanan
  ADD CONSTRAINT ck_laporan_saldo
  CHECK (saldo_akhir = saldo_awal + total_masuk - total_keluar);