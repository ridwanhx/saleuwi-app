-- CreateEnum
CREATE TYPE "status_bansos" AS ENUM ('USULAN', 'TERVERIFIKASI', 'AKTIF', 'DICABUT', 'SELESAI');

-- CreateTable
CREATE TABLE "program_bansos" (
    "id" UUID NOT NULL,
    "nama" VARCHAR(100),
    "penyelenggara" VARCHAR(100),
    "deskripsi" TEXT,
    "is_aktif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "program_bansos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "penerima_bansos" (
    "id" UUID NOT NULL,
    "program_bansos_id" UUID NOT NULL,
    "kk_id" UUID NOT NULL,
    "periode_mulai" DATE NOT NULL,
    "periode_selesai" DATE,
    "status" "status_bansos" NOT NULL,
    "no_referensi" VARCHAR(60),
    "berkas_id" UUID,
    "catatan" TEXT,

    CONSTRAINT "penerima_bansos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "program_bansos_nama_key" ON "program_bansos"("nama");

-- CreateIndex
CREATE INDEX "penerima_bansos_kk_id_idx" ON "penerima_bansos"("kk_id");

-- CreateIndex
CREATE UNIQUE INDEX "penerima_bansos_program_bansos_id_kk_id_periode_mulai_key" ON "penerima_bansos"("program_bansos_id", "kk_id", "periode_mulai");

-- AddForeignKey
ALTER TABLE "penerima_bansos" ADD CONSTRAINT "penerima_bansos_program_bansos_id_fkey" FOREIGN KEY ("program_bansos_id") REFERENCES "program_bansos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penerima_bansos" ADD CONSTRAINT "penerima_bansos_kk_id_fkey" FOREIGN KEY ("kk_id") REFERENCES "kartu_keluarga"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penerima_bansos" ADD CONSTRAINT "penerima_bansos_berkas_id_fkey" FOREIGN KEY ("berkas_id") REFERENCES "berkas"("id") ON DELETE SET NULL ON UPDATE CASCADE;
