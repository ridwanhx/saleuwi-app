/*
  Warnings:

  - You are about to drop the `Post` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "status_user" AS ENUM ('AKTIF', 'NONAKTIF', 'TERKUNCI');

-- CreateEnum
CREATE TYPE "level_scope" AS ENUM ('RW', 'RT', 'SELF');

-- DropForeignKey
ALTER TABLE "Post" DROP CONSTRAINT "Post_authorId_fkey";

-- DropTable
DROP TABLE "Post";

-- DropTable
DROP TABLE "User";

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "nik" VARCHAR(20),
    "no_hp" VARCHAR(16),
    "password_hash" TEXT,
    "warga_id" UUID,
    "status" "status_user" NOT NULL DEFAULT 'AKTIF',
    "last_login_at" TIMESTAMPTZ,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "warga" (
    "id" UUID NOT NULL,

    CONSTRAINT "warga_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" SMALLSERIAL NOT NULL,
    "kode" VARCHAR(30),
    "nama" VARCHAR(60),
    "level_scope" "status_user" NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" SMALLSERIAL NOT NULL,
    "kode" VARCHAR(60),
    "deskripsi" TEXT,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_nik_key" ON "users"("nik");

-- CreateIndex
CREATE UNIQUE INDEX "users_no_hp_key" ON "users"("no_hp");

-- CreateIndex
CREATE UNIQUE INDEX "users_warga_id_key" ON "users"("warga_id");

-- CreateIndex
CREATE UNIQUE INDEX "roles_kode_key" ON "roles"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "roles_nama_key" ON "roles"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_kode_key" ON "permissions"("kode");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_warga_id_fkey" FOREIGN KEY ("warga_id") REFERENCES "warga"("id") ON DELETE SET NULL ON UPDATE CASCADE;
