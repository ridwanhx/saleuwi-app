-- CreateTable
CREATE TABLE "berkas" (
    "id" UUID NOT NULL,
    "storage_key" TEXT NOT NULL,
    "nama_asli" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(100) NOT NULL,
    "ukuran_bytes" BIGINT NOT NULL,
    "checksum_sha256" CHAR(64) NOT NULL,
    "diunggah_oleh" UUID NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "berkas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ref_agama" (
    "id" SMALLSERIAL NOT NULL,
    "kode" VARCHAR(10) NOT NULL,
    "nama" VARCHAR(50) NOT NULL,

    CONSTRAINT "ref_agama_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ref_pendidikan" (
    "id" SMALLSERIAL NOT NULL,
    "kode" VARCHAR(10) NOT NULL,
    "nama" VARCHAR(60) NOT NULL,
    "urutan" SMALLINT NOT NULL,

    CONSTRAINT "ref_pendidikan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ref_pekerjaan" (
    "id" SMALLSERIAL NOT NULL,
    "kode" VARCHAR(10) NOT NULL,
    "nama" VARCHAR(100) NOT NULL,

    CONSTRAINT "ref_pekerjaan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "berkas_storage_key_key" ON "berkas"("storage_key");

-- CreateIndex
CREATE UNIQUE INDEX "ref_agama_kode_key" ON "ref_agama"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "ref_pendidikan_kode_key" ON "ref_pendidikan"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "ref_pekerjaan_kode_key" ON "ref_pekerjaan"("kode");

-- AddForeignKey
ALTER TABLE "berkas" ADD CONSTRAINT "berkas_diunggah_oleh_fkey" FOREIGN KEY ("diunggah_oleh") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
