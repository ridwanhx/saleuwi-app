import { hash } from "bcryptjs";
import type { PrismaClient } from "@/app/generated/prisma/client";

const ADMIN_ROLE = "KETUA_RW";
const SUPERADMIN_ROLE = "SUPERADMIN";
const BCRYPT_COST = 12;

function getJakartaToday(): Date {
  return new Date(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()),
  );
}

async function ensureUserWithPassword(
  prisma: PrismaClient,
  email: string,
  password: string,
  envLabel: string,
): Promise<string> {
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new Error(`${envLabel} minimal 8 karakter dan maksimal 72 byte.`);
  }

  let user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true },
  });

  if (!user) {
    user = await prisma.user.create({
      data: { email, passwordHash: await hash(password, BCRYPT_COST) },
      select: { id: true, passwordHash: true },
    });
  } else if (!user.passwordHash) {
    // akun dengan email ini sudah dibuat dari halaman User tetapi belum punya password
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await hash(password, BCRYPT_COST) },
    });
  }

  return user.id;
}

export async function seedAdmin(prisma: PrismaClient, rwId: string): Promise<string | null> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn("ADMIN_EMAIL / ADMIN_PASSWORD belum diisi: admin pertama tidak dibuat.");
    return null;
  }

  const role = await prisma.role.findUniqueOrThrow({
    where: { kode: ADMIN_ROLE },
    select: { id: true },
  });

  const userId = await ensureUserWithPassword(prisma, email, password, "ADMIN_PASSWORD");

  const assigned = await prisma.userRole.findFirst({
    where: { userId, roleId: role.id, rwId, isAktif: true },
    select: { id: true },
  });
  if (!assigned) {
    await prisma.userRole.create({
      data: { userId, roleId: role.id, rwId, berlakuMulai: getJakartaToday() },
    });
  }

  return email;
}

export async function seedSuperadmin(prisma: PrismaClient): Promise<string | null> {
  const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;
  if (!email || !password) {
    console.warn("SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD belum diisi: superadmin tidak dibuat.");
    return null;
  }

  const role = await prisma.role.findUniqueOrThrow({
    where: { kode: SUPERADMIN_ROLE },
    select: { id: true },
  });

  const userId = await ensureUserWithPassword(prisma, email, password, "SUPERADMIN_PASSWORD");

  const assigned = await prisma.userRole.findFirst({
    where: { userId, roleId: role.id, rwId: null, rtId: null, isAktif: true },
    select: { id: true },
  });
  if (!assigned) {
    await prisma.userRole.create({
      data: {
        userId,
        roleId: role.id,
        rwId: null,
        rtId: null,
        berlakuMulai: getJakartaToday(),
      },
    });
  }

  return email;
}