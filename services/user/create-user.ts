import { StatusUser } from "@/app/generated/prisma/enums";
import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { recordAuditLog } from "@/services/audit.service";
import { hasUnsafeCharacters, normalizeEmail, normalizeNik, normalizeToE164 } from "./_lib";

export async function createUser(
  payload: {
    nik?: string | null;
    email?: string | null;
    noHp?: string | null;
    passwordHash?: string | null;
    wargaId?: string | null;
    status?: StatusUser;
  },
  auditContext?: AuditContext
) {
  const nik = payload.nik?.trim() ? normalizeNik(payload.nik) : null;
  const email = payload.email?.trim() ? normalizeEmail(payload.email) : null;
  const noHp = payload.noHp?.trim() ? normalizeToE164(payload.noHp.trim()) : null;
  const wargaId = payload.wargaId?.trim() || null;
  const passwordHash = payload.passwordHash?.trim() || null;

  if (wargaId && hasUnsafeCharacters(wargaId)) {
    throw new Error("INVALID_WARGA_ID");
  }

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

  // Cek apakah wargaId valid dan belum terhubung ke akun user lain
  let scopeWilayah: { rwId: string; rtId: string } | null = null;
  if (wargaId) {
    const wargaExists = await prisma.warga.findUnique({
      where: { id: wargaId },
      select: {
        id: true,
        kartuKeluarga: {
          select: {
            rtId: true,
            rt: { select: { rwId: true } },
          },
        },
      },
    });
    if (!wargaExists) throw new Error("WARGA_NOT_FOUND");

    const existingWargaUser = await prisma.user.findUnique({ where: { wargaId } });
    if (existingWargaUser) throw new Error("WARGA_ALREADY_HAS_ACCOUNT");

    scopeWilayah = {
      rwId: wargaExists.kartuKeluarga.rt.rwId,
      rtId: wargaExists.kartuKeluarga.rtId,
    };
  }

  return await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        nik,
        email,
        noHp,
        passwordHash,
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

    await recordAuditLog(tx, {
      actorId: auditContext?.actorId ?? null,
      actorRole: auditContext?.actorRole ?? null,
      rwId: scopeWilayah?.rwId ?? null,
      rtId: scopeWilayah?.rtId ?? null,
      aksi: "USER_CREATED",
      entitas: "users",
      entitasId: created.id,
      ringkasan: "Membuat akun user baru",
      dataBaru: {
        status: created.status,
        wargaId: created.wargaId,
        hasNik: Boolean(created.nik),
        hasEmail: Boolean(created.email),
        hasNoHp: Boolean(created.noHp),
      },
      ipAddress: auditContext?.ipAddress ?? null,
      userAgent: auditContext?.userAgent ?? null,
    });

    return created;
  });
}