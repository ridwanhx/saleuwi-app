import { compare, hash } from "bcryptjs";
import prisma from "@/lib/prisma";
import { hashNik } from "@/lib/nik-crypto";
import { Prisma, StatusUser, StatusWarga } from "@/app/generated/prisma/client";
import {
  normalizeDate,
  normalizeOptionalText,
} from "./civil-registry/_lib";

const NIK_REGEX = /^\d{16}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NO_HP_REGEX = /^\+?\d{8,15}$/;
const STATUS_WARGA_AKTIF: StatusWarga[] = [StatusWarga.TETAP, StatusWarga.KONTRAK];

const BCRYPT_COST = 12;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72; // batas bcrypt: lebih dari ini terpotong diam-diam
const MAX_FAILED_LOGIN = 5;
const LOCK_MINUTES = 15;
const ROLE_WARGA = "WARGA";

// Hash palsu (cost sama) agar waktu respons login seragam, baik akun ada maupun tidak
const DUMMY_HASH = "$2b$12$rjWIv4H6lwh.QLgq2Cvgxeks1vEVPjdBj009co6AOK5htKD1/GfMS";

const AUTH_USER_SELECT = {
  id: true,
  nik: true,
  email: true,
  noHp: true,
  wargaId: true,
  status: true,
} as const;

function normalizeNik(raw: string): string {
  const cleaned = raw.trim();
  if (!NIK_REGEX.test(cleaned)) throw new Error("INVALID_NIK_FORMAT");
  return cleaned;
}

// Password tidak di-trim: spasi di awal/akhir adalah bagian dari password
function normalizePassword(raw: string): string {
  if (raw.length < PASSWORD_MIN_LENGTH || Buffer.byteLength(raw) > PASSWORD_MAX_BYTES) {
    throw new Error("INVALID_PASSWORD");
  }
  return raw;
}

function normalizeEmail(raw: string | null | undefined): string | null {
  const email = normalizeOptionalText(raw, 255, "INVALID_EMAIL")?.toLowerCase() ?? null;
  if (email && !EMAIL_REGEX.test(email)) throw new Error("INVALID_EMAIL");
  return email;
}

function normalizeNoHp(raw: string | null | undefined): string | null {
  const noHp = normalizeOptionalText(raw, 16, "INVALID_NO_HP");
  if (noHp && !NO_HP_REGEX.test(noHp)) throw new Error("INVALID_NO_HP");
  return noHp;
}

// Kolom DATE tanpa jam: bandingkan bagian tanggalnya saja (UTC)
const sameDate = (a: Date, b: Date) => a.toISOString().slice(0, 10) === b.toISOString().slice(0, 10);

// Tanggal hari ini di WIB sebagai Date (UTC 00:00), untuk kolom DATE
const todayJakarta = () =>
  new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()));

// NIK / email / no. HP yang dipakai akun lain (termasuk balapan antar request) dijaga constraint unique DB
async function mapDbError<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw new Error("USER_ALREADY_EXISTS");
    }
    throw e;
  }
}

// Registrasi / aktivasi akun warga.
// Identitas diverifikasi dari data kependudukan: NIK harus terdaftar sebagai warga aktif DAN
// tanggal lahirnya cocok. Semua kegagalan verifikasi memakai satu kode agar NIK tidak bisa ditebak.
// - Belum ada akun            -> buat akun + role WARGA.
// - Akun ada tanpa password   -> aktivasi (akun yang dibuat admin dari halaman User); role tidak diubah.
// - Akun sudah berpassword    -> USER_ALREADY_EXISTS.
export async function registerUser(payload: {
  nik: string;
  tanggalLahir: Date;
  password: string;
  email?: string | null;
  noHp?: string | null;
}) {
  const nik = normalizeNik(payload.nik);
  const tanggalLahir = normalizeDate(payload.tanggalLahir, "INVALID_TANGGAL_LAHIR");
  const password = normalizePassword(payload.password);
  const email = normalizeEmail(payload.email);
  const noHp = normalizeNoHp(payload.noHp);

  const warga = await prisma.warga.findUnique({
    where: { nikHash: hashNik(nik) },
    select: { id: true, tanggalLahir: true, status: true },
  });
  if (
    !warga ||
    !STATUS_WARGA_AKTIF.includes(warga.status) ||
    !sameDate(warga.tanggalLahir, tanggalLahir)
  ) {
    throw new Error("WARGA_VERIFICATION_FAILED");
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ wargaId: warga.id }, { nik }] },
    select: { id: true, nik: true, wargaId: true, passwordHash: true, deletedAt: true },
  });

  const passwordHash = await hash(password, BCRYPT_COST);

  if (existing) {
    const canActivate =
      !existing.passwordHash &&
      !existing.deletedAt &&
      (!existing.wargaId || existing.wargaId === warga.id);
    if (!canActivate) throw new Error("USER_ALREADY_EXISTS");

    return await mapDbError(() =>
      prisma.user.update({
        where: { id: existing.id },
        data: {
          passwordHash,
          wargaId: warga.id,
          ...(existing.nik ? {} : { nik }),
          ...(email ? { email } : {}),
          ...(noHp ? { noHp } : {}),
        },
        select: AUTH_USER_SELECT,
      })
    );
  }

  const role = await prisma.role.findUnique({ where: { kode: ROLE_WARGA }, select: { id: true } });
  if (!role) throw new Error("ROLE_WARGA_NOT_FOUND"); // seeder role belum dijalankan

  return await mapDbError(() =>
    prisma.user.create({
      data: {
        nik,
        email,
        noHp,
        passwordHash,
        wargaId: warga.id,
        userRoles: { create: { roleId: role.id, berlakuMulai: todayJakarta() } },
      },
      select: AUTH_USER_SELECT,
    })
  );
}

// User + role yang sedang berlaku (isAktif & dalam rentang tanggal), dipakai login dan sesi
function findAuthUser(where: Prisma.UserWhereInput) {
  const today = todayJakarta();
  return prisma.user.findFirst({
    where,
    select: {
      ...AUTH_USER_SELECT,
      passwordHash: true,
      lockedUntil: true,
      userRoles: {
        where: {
          isAktif: true,
          berlakuMulai: { lte: today },
          OR: [{ berlakuSampai: null }, { berlakuSampai: { gte: today } }],
        },
        select: { rwId: true, rtId: true, role: { select: { kode: true, nama: true, levelScope: true } } },
      },
    },
  });
}

type AuthUserRow = NonNullable<Awaited<ReturnType<typeof findAuthUser>>>;

// Bentuk publik: tanpa passwordHash / lockedUntil
function toAuthUser(user: AuthUserRow) {
  return {
    id: user.id,
    nik: user.nik,
    email: user.email,
    noHp: user.noHp,
    wargaId: user.wargaId,
    status: user.status,
    roles: user.userRoles.map((ur) => ({
      kode: ur.role.kode,
      nama: ur.role.nama,
      levelScope: ur.role.levelScope,
      rwId: ur.rwId,
      rtId: ur.rtId,
    })),
  };
}

async function registerFailedLogin(userId: string) {
  const { failedLoginCount } = await prisma.user.update({
    where: { id: userId },
    data: { failedLoginCount: { increment: 1 } },
    select: { failedLoginCount: true },
  });

  if (failedLoginCount >= MAX_FAILED_LOGIN) {
    await prisma.user.update({
      where: { id: userId },
      data: { failedLoginCount: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) },
    });
  }
}

// Verifikasi kredensial. `identifier` boleh NIK, email, atau no. HP.
// Hasilnya (id + role aktif) adalah bahan untuk membuat sesi; service ini tidak membuat sesi/cookie.
// Gagal karena akun tidak ada / password salah / belum diaktivasi selalu INVALID_CREDENTIALS (tanpa petunjuk).
// Status akun (nonaktif/terkunci) baru diberitahukan setelah password terbukti benar.
export async function authenticateUser(payload: { identifier: string; password: string }) {
  const identifier = payload.identifier.trim();
  if (!identifier || identifier.length > 255) throw new Error("IDENTIFIER_REQUIRED");
  if (!payload.password) throw new Error("PASSWORD_REQUIRED");
  // register menolak password > 72 byte, jadi yang seperti ini pasti salah (hindari terpotong oleh bcrypt)
  if (Buffer.byteLength(payload.password) > PASSWORD_MAX_BYTES) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const user = await findAuthUser({
    deletedAt: null,
    OR: [{ nik: identifier }, { noHp: identifier }, { email: { equals: identifier, mode: "insensitive" } }],
  });

  const now = new Date();
  if (user?.lockedUntil && user.lockedUntil > now) throw new Error("TOO_MANY_ATTEMPTS");

  // compare selalu dijalankan (ke hash palsu bila akun tidak ada) agar waktu respons seragam
  const passwordMatches = await compare(payload.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !user.passwordHash || !passwordMatches) {
    if (user) await registerFailedLogin(user.id);
    throw new Error("INVALID_CREDENTIALS");
  }

  if (user.status !== StatusUser.AKTIF) {
    throw new Error(user.status === StatusUser.TERKUNCI ? "ACCOUNT_LOCKED" : "ACCOUNT_INACTIVE");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: now, failedLoginCount: 0, lockedUntil: null },
  });

  return toAuthUser(user);
}

// Dipakai untuk memvalidasi sesi di setiap request: status & role dibaca ulang dari database,
// jadi akun yang dinonaktifkan / role yang dicabut langsung berlaku tanpa menunggu sesi habis.
export async function retrieveSessionUser(id: string) {
  const userId = id.trim();
  if (!userId) return null;

  const user = await findAuthUser({ id: userId, deletedAt: null });
  return user && user.status === StatusUser.AKTIF ? toAuthUser(user) : null;
}
