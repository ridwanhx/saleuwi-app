-- CreateTable
CREATE TABLE "warga_status_history" (
    "id" UUID NOT NULL,
    "warga_id" UUID NOT NULL,
    "status_lama" "status_warga",
    "status_baru" "status_warga" NOT NULL,
    "tanggal_efektif" DATE NOT NULL,
    "keterangan" TEXT,
    "alamat_tujuan" TEXT,
    "berkas_id" UUID,
    "dicatat_oleh" UUID NOT NULL,

    CONSTRAINT "warga_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "warga_status_history_warga_id_tanggal_efektif_idx" ON "warga_status_history"("warga_id", "tanggal_efektif" DESC);

-- AddForeignKey
ALTER TABLE "warga_status_history" ADD CONSTRAINT "warga_status_history_warga_id_fkey" FOREIGN KEY ("warga_id") REFERENCES "warga"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "warga_status_history" ADD CONSTRAINT "warga_status_history_berkas_id_fkey" FOREIGN KEY ("berkas_id") REFERENCES "berkas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "warga_status_history" ADD CONSTRAINT "warga_status_history_dicatat_oleh_fkey" FOREIGN KEY ("dicatat_oleh") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
