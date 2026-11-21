import prisma from "@/lib/prisma";
import { StatusUser } from "@/app/generated/prisma/client";

// Helper normalisasi & validasi nomor HP ke format E.164 (+628...)
function normalizeToE164(phone: string): string {
  let cleaned = phone.replace(/[\s\-()]/g, "");

  if (cleaned.startsWith("0")) {
    cleaned = "+62" + cleaned.slice(1);
  } else if (cleaned.startsWith("62")) {
    cleaned = "+" + cleaned;
  }

  const e164Regex = /^\+[1-9]\d{6,14}$/;
  if (!e164Regex.test(cleaned)) {
    throw new Error("INVALID_PHONE_FORMAT");
  }

  return cleaned;
}

export async function retrieveUsers() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      nik: true,
      email: true,
      noHp: true,
      wargaId: true,
      status: true,
      lastLoginAt: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return users;
}

export async function createUser(payload: {
  nik?: string | null;
  email?: string | null;
  noHp?: string | null;
  passwordHash?: string | null;
  wargaId?: string | null;
  status?: StatusUser;
}) {
  const nik = payload.nik?.trim() || null;
  const email = payload.email?.trim().toLowerCase() || null;
  const noHp = payload.noHp?.trim() ? normalizeToE164(payload.noHp.trim()) : null;
  const wargaId = payload.wargaId?.trim() || null;

  // Minimal harus ada salah satu identitas login (NIK, Email, atau No. HP)
  if (!nik && !email && !noHp) {
    throw new Error("IDENTIFIER_REQUIRED");
  }

  // Cek duplikat NIK jika diisi
  if (nik) {
    const existingNik = await prisma.user.findUnique({ where: { nik } });
    if (existingNik) throw new Error("NIK_ALREADY_EXISTS");
  }

  // Cek duplikat Email jika diisi
  if (email) {
    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail) throw new Error("EMAIL_ALREADY_EXISTS");
  }

  // Cek duplikat No. HP jika diisi
  if (noHp) {
    const existingPhone = await prisma.user.findUnique({ where: { noHp } });
    if (existingPhone) throw new Error("PHONE_ALREADY_EXISTS");
  }

  // Cek apakah wargaId sudah terhubung ke akun user lain
  if (wargaId) {
    const existingWargaUser = await prisma.user.findUnique({ where: { wargaId } });
    if (existingWargaUser) throw new Error("WARGA_ALREADY_HAS_ACCOUNT");
  }

  return await prisma.user.create({
    data: {
      nik,
      email,
      noHp,
      passwordHash: payload.passwordHash || null,
      wargaId,
      status: payload.status ?? StatusUser.AKTIF,
    },
    select: {
      id: true,
      nik: true,
      email: true,
      noHp: true,
      wargaId: true,
      status: true,
      createdAt: true,
    },
  });
}
