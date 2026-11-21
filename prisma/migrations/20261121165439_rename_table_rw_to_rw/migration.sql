/*
  Warnings:

  - You are about to drop the `Rw` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "Rw";

-- CreateTable
CREATE TABLE "rw" (
    "id" UUID NOT NULL,
    "kode" VARCHAR(20) NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "kelurahan" VARCHAR(100) NOT NULL,
    "kecamatan" VARCHAR(100) NOT NULL,
    "kota_kabupaten" VARCHAR(100) NOT NULL,
    "provinsi" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "rw_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "rw_kode_key" ON "rw"("kode");
