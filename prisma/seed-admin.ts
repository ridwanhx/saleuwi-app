import { hash } from "bcryptjs";
import type { PrismaClient } from "@/app/generated/prisma/client";

const ADMIN_ROLE = "KETUA_RW";
const BCRYPT_COST = 12;

// Admin pertama (Ketua RW) untuk bisa login sebelum ada data warga. Kredensial dari .env, tidak ditulis di kode:
//   ADMIN_EMAIL=...   ADMIN_PASSWORD=... (min. 8 karakter, maks. 72 byte)
// Aman dijalankan berulang: akun yang sudah berpassword tidak ditimpa.
export async function seedAdmin(prisma: PrismaClient, rwId: string): Promise<string | null> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn("ADMIN_EMAIL / ADMIN_PASSWORD belum diisi: admin pertama tidak dibuat.");
    return null;
  }
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new Error("ADMIN_PASSWORD minimal 8 karakter dan maksimal 72 byte.");
  }

  const role = await prisma.role.findUniqueOrThrow({
    where: { kode: ADMIN_ROLE },
    select: { id: true },
  });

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

  const assigned = await prisma.userRole.findFirst({
    where: { userId: user.id, roleId: role.id, rwId, isAktif: true },
    select: { id: true },
  });
  if (!assigned) {
    const today = new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()));
    await prisma.userRole.create({
      data: { userId: user.id, roleId: role.id, rwId, berlakuMulai: today },
    });
  }

  return email;
}
