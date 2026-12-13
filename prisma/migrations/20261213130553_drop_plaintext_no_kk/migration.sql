/*
  Warnings:

  - You are about to drop the column `no_kk` on the `kartu_keluarga` table. All the data in the column will be lost.
  - Made the column `no_kk_enc` on table `kartu_keluarga` required. This step will fail if there are existing NULL values in that column.
  - Made the column `no_kk_hash` on table `kartu_keluarga` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "kartu_keluarga_no_kk_key";

-- AlterTable
ALTER TABLE "kartu_keluarga" DROP COLUMN "no_kk",
ALTER COLUMN "no_kk_enc" SET NOT NULL,
ALTER COLUMN "no_kk_hash" SET NOT NULL;
