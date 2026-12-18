import "dotenv/config";
import { LevelScope, PrismaClient } from "@/app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { AGAMA_SEED, PEKERJAAN_SEED, PENDIDIKAN_SEED } from "./seed-data/referensi";
import { seedAdmin, seedSuperadmin } from "./seed-admin";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const ROLES_SEED = [
  { kode: "SUPERADMIN", nama: "Superadmin", levelScope: LevelScope.GLOBAL },
  { kode: "KETUA_RW", nama: "Ketua RW", levelScope: LevelScope.RW },
  { kode: "KETUA_RT", nama: "Ketua RT", levelScope: LevelScope.RT },
  { kode: "BENDAHARA", nama: "Bendahara", levelScope: LevelScope.RT },
  { kode: "SEKRETARIS", nama: "Sekretaris", levelScope: LevelScope.RT },
  { kode: "WARGA", nama: "Warga", levelScope: LevelScope.SELF },
] as const;

const RW_SEED = {
  kode: "RW-05",
  nama: "RW 05 Saleuwi",
  kelurahan: "Baleendah",
  kecamatan: "Baleendah",
  kotaKabupaten: "Kabupaten Bandung",
  provinsi: "Jawa Barat",
};

const RT_NUMBERS = [1, 2, 3];

async function seedRoles() {
  for (const role of ROLES_SEED) {
    await prisma.role.upsert({
      where: { kode: role.kode },
      update: { nama: role.nama, levelScope: role.levelScope },
      create: role,
    });
  }
}

async function seedReferensi() {
  for (const agama of AGAMA_SEED) {
    await prisma.refAgama.upsert({
      where: { kode: agama.kode },
      update: { nama: agama.nama },
      create: agama,
    });
  }

  for (const pendidikan of PENDIDIKAN_SEED) {
    await prisma.refPendidikan.upsert({
      where: { kode: pendidikan.kode },
      update: { nama: pendidikan.nama, urutan: pendidikan.urutan },
      create: pendidikan,
    });
  }

  for (const pekerjaan of PEKERJAAN_SEED) {
    await prisma.refPekerjaan.upsert({
      where: { kode: pekerjaan.kode },
      update: { nama: pekerjaan.nama },
      create: pekerjaan,
    });
  }
}

async function seedWilayah() {
  const rw = await prisma.rw.upsert({
    where: { kode: RW_SEED.kode },
    update: {
      nama: RW_SEED.nama,
      kelurahan: RW_SEED.kelurahan,
      kecamatan: RW_SEED.kecamatan,
      kotaKabupaten: RW_SEED.kotaKabupaten,
      provinsi: RW_SEED.provinsi,
    },
    create: RW_SEED,
    select: { id: true, kode: true, nama: true },
  });

  for (const nomor of RT_NUMBERS) {
    const nama = `RT ${String(nomor).padStart(2, "0")}`;
    await prisma.rt.upsert({
      where: {
        rwId_nomor: {
          rwId: rw.id,
          nomor,
        },
      },
      update: { nama },
      create: {
        rwId: rw.id,
        nomor,
        nama,
      },
    });
  }

  return rw;
}

async function main() {
  await seedRoles();
  await seedReferensi();
  const rw = await seedWilayah();
  const adminEmail = await seedAdmin(prisma, rw.id);
  const superadminEmail = await seedSuperadmin(prisma);

  console.log(
    `Seed selesai: ${ROLES_SEED.length} role, referensi (${AGAMA_SEED.length} agama, ${PENDIDIKAN_SEED.length} pendidikan, ${PEKERJAAN_SEED.length} pekerjaan) & wilayah ${rw.kode} (RT 01 - RT 03).`,
  );
  if (adminEmail) {
    console.log(`Admin RW aktif: ${adminEmail} (${rw.kode})`);
  }
  if (superadminEmail) {
    console.log(`Superadmin aktif: ${superadminEmail} (GLOBAL)`);
  }
}

main()
  .catch((error) => {
    console.error("Gagal menjalankan seeder:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });