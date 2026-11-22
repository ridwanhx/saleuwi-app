/*
  Warnings:

  - A unique constraint covering the columns `[nik_hash]` on the table `warga` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `level_scope` on the `roles` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `agama_id` to the `warga` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hubungan_keluarga` to the `warga` table without a default value. This is not possible if the table is not empty.
  - Added the required column `jenis_kelamin` to the `warga` table without a default value. This is not possible if the table is not empty.
  - Added the required column `kk_id` to the `warga` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nama_lengkap` to the `warga` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nik_enc` to the `warga` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nik_hash` to the `warga` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `warga` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status_perkawinan` to the `warga` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status_sejak` to the `warga` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tanggal_lahir` to the `warga` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tempat_lahir` to the `warga` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "status_kk" AS ENUM ('AKTIF', 'NONAKTIF');

-- CreateEnum
CREATE TYPE "jenis_kelamin" AS ENUM ('LAKI_LAKI', 'PEREMPUAN');

-- CreateEnum
CREATE TYPE "golongan_darah" AS ENUM ('A', 'B', 'AB', 'O', 'TIDAK_TAHU');

-- CreateEnum
CREATE TYPE "status_perkawinan" AS ENUM ('BELUM_KAWIN', 'KAWIN_TERCATAT', 'KAWIN_BELUM_TERCATAT', 'CERAI_HIDUP', 'CERAI_MATI');

-- CreateEnum
CREATE TYPE "hubungan_keluarga" AS ENUM ('KEPALA_KELUARGA', 'SUAMI', 'ISTRI', 'ANAK', 'MENANTU', 'CUCU', 'ORANG_TUA', 'MERTUA', 'FAMILI_LAIN', 'PEMBANTU', 'LAINNYA');

-- CreateEnum
CREATE TYPE "kewarganegaraan" AS ENUM ('WNI', 'WNA');

-- CreateEnum
CREATE TYPE "status_warga" AS ENUM ('TETAP', 'KONTRAK', 'PINDAH', 'MENINGGAL');

-- AlterTable
ALTER TABLE "roles" DROP COLUMN "level_scope",
ADD COLUMN     "level_scope" "level_scope" NOT NULL;

-- AlterTable
ALTER TABLE "warga" ADD COLUMN     "agama_id" SMALLINT NOT NULL,
ADD COLUMN     "golongan_darah" "golongan_darah",
ADD COLUMN     "hubungan_keluarga" "hubungan_keluarga" NOT NULL,
ADD COLUMN     "jenis_kelamin" "jenis_kelamin" NOT NULL,
ADD COLUMN     "kewarganegaraan" "kewarganegaraan" NOT NULL DEFAULT 'WNI',
ADD COLUMN     "kk_id" UUID NOT NULL,
ADD COLUMN     "nama_ayah" VARCHAR(150),
ADD COLUMN     "nama_ibu" VARCHAR(150),
ADD COLUMN     "nama_lengkap" VARCHAR(150) NOT NULL,
ADD COLUMN     "nik_enc" BYTEA NOT NULL,
ADD COLUMN     "nik_hash" CHAR(64) NOT NULL,
ADD COLUMN     "no_hp" VARCHAR(20),
ADD COLUMN     "no_kitap" VARCHAR(30),
ADD COLUMN     "no_paspor" VARCHAR(30),
ADD COLUMN     "pekerjaan_id" SMALLINT,
ADD COLUMN     "pendidikan_id" SMALLINT,
ADD COLUMN     "status" "status_warga" NOT NULL,
ADD COLUMN     "status_perkawinan" "status_perkawinan" NOT NULL,
ADD COLUMN     "status_sejak" DATE NOT NULL,
ADD COLUMN     "tanggal_lahir" DATE NOT NULL,
ADD COLUMN     "tanggal_perkawinan" DATE,
ADD COLUMN     "tempat_lahir" VARCHAR(100) NOT NULL;

-- CreateTable
CREATE TABLE "kartu_keluarga" (
    "id" UUID NOT NULL,
    "rt_id" UUID NOT NULL,
    "no_kk" VARCHAR(16) NOT NULL,
    "alamat_jalan" VARCHAR(150) NOT NULL,
    "blok" VARCHAR(20),
    "nomor_rumah" VARCHAR(20) NOT NULL,
    "kode_pos" VARCHAR(10),
    "tanggal_dikeluarkan" DATE,
    "status" "status_kk" NOT NULL DEFAULT 'AKTIF',
    "tanggal_terdaftar" DATE NOT NULL,
    "dinonaktifkan_pada" DATE,
    "alasan_nonaktif" TEXT,

    CONSTRAINT "kartu_keluarga_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "kartu_keluarga_no_kk_key" ON "kartu_keluarga"("no_kk");

-- CreateIndex
CREATE INDEX "kartu_keluarga_rt_id_status_idx" ON "kartu_keluarga"("rt_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "warga_nik_hash_key" ON "warga"("nik_hash");

-- CreateIndex
CREATE INDEX "warga_kk_id_idx" ON "warga"("kk_id");

-- CreateIndex
CREATE INDEX "warga_status_idx" ON "warga"("status");

-- AddForeignKey
ALTER TABLE "kartu_keluarga" ADD CONSTRAINT "kartu_keluarga_rt_id_fkey" FOREIGN KEY ("rt_id") REFERENCES "rt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "warga" ADD CONSTRAINT "warga_kk_id_fkey" FOREIGN KEY ("kk_id") REFERENCES "kartu_keluarga"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "warga" ADD CONSTRAINT "warga_agama_id_fkey" FOREIGN KEY ("agama_id") REFERENCES "ref_agama"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "warga" ADD CONSTRAINT "warga_pendidikan_id_fkey" FOREIGN KEY ("pendidikan_id") REFERENCES "ref_pendidikan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "warga" ADD CONSTRAINT "warga_pekerjaan_id_fkey" FOREIGN KEY ("pekerjaan_id") REFERENCES "ref_pekerjaan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
