/*
  Warnings:

  - A unique constraint covering the columns `[no_kk_hash]` on the table `kartu_keluarga` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "kartu_keluarga_rt_id_status_idx";

-- AlterTable
ALTER TABLE "kartu_keluarga" ADD COLUMN     "deleted_at" TIMESTAMPTZ,
ADD COLUMN     "no_kk_enc" BYTEA,
ADD COLUMN     "no_kk_hash" CHAR(64),
ALTER COLUMN "no_kk" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "kartu_keluarga_no_kk_hash_key" ON "kartu_keluarga"("no_kk_hash");

-- CreateIndex
CREATE INDEX "kartu_keluarga_rt_id_status_deleted_at_idx" ON "kartu_keluarga"("rt_id", "status", "deleted_at");
