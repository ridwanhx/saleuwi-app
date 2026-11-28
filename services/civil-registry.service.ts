import prisma from "@/lib/prisma";
import { Prisma, StatusKk, StatusWarga } from "@/app/generated/prisma/client";

const NO_KK_REGEX = /^\d{16}$/;
const HAS_HTML_OR_CONTROL_REGEX = /[<>]|[\x00-\x1F\x7F]/;
const STATUS_WARGA_AKTIF = [StatusWarga.TETAP, StatusWarga.KONTRAK];

function hasUnsafeCharacters(value: string): boolean {
  return HAS_HTML_OR_CONTROL_REGEX.test(value);
}

function normalizeNoKk(raw: string): string {
  const cleaned = raw.trim();
  if (!NO_KK_REGEX.test(cleaned)) {
    throw new Error("INVALID_NO_KK_FORMAT");
  }
  return cleaned;
}

// Teks wajib: trim, tolak karakter HTML/kontrol, tolak kosong & melebihi panjang kolom
function normalizeRequiredText(raw: string, max: number, errorCode: string): string {
  const cleaned = raw.trim();
  if (!cleaned || cleaned.length > max || hasUnsafeCharacters(cleaned)) {
    throw new Error(errorCode);
  }
  return cleaned;
}

// Teks opsional: kosong -> null
function normalizeOptionalText(
  raw: string | null | undefined,
  max: number,
  errorCode: string
): string | null {
  return raw?.trim() ? normalizeRequiredText(raw, max, errorCode) : null;
}

function normalizeDate(raw: Date, errorCode: string): Date {
  if (!(raw instanceof Date) || Number.isNaN(raw.getTime())) {
    throw new Error(errorCode);
  }
  return raw;
}

// KP-11: nomor KK dimasking secara default (tampil 4 digit terakhir)
function maskNoKk(noKk: string): string {
  return "*".repeat(12) + noKk.slice(-4);
}

async function assertRtExists(rtId: string) {
  if (hasUnsafeCharacters(rtId)) throw new Error("INVALID_RT_ID");
  const rt = await prisma.rt.findUnique({ where: { id: rtId }, select: { id: true } });
  if (!rt) throw new Error("RT_NOT_FOUND");
}

export async function retrieveKartuKeluarga(options?: {
  rtId?: string;
  status?: StatusKk;
  search?: string; // no. KK, alamat, atau nama kepala keluarga
  page?: number;
  pageSize?: number;
  maskNoKk?: boolean; // default true
}) {
  const page = Math.max(1, Math.floor(options?.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(options?.pageSize ?? 20)));
  const search = options?.search?.trim();
  const shouldMask = options?.maskNoKk ?? true;

  const where: Prisma.KartuKeluargaWhereInput = {
    ...(options?.rtId ? { rtId: options.rtId } : {}),
    ...(options?.status ? { status: options.status } : {}),
    ...(search
      ? {
          OR: [
            { noKk: { contains: search } },
            { alamatJalan: { contains: search, mode: "insensitive" } },
            {
              warga: {
                some: {
                  namaLengkap: { contains: search, mode: "insensitive" },
                  hubunganKeluarga: "KEPALA_KELUARGA",
                },
              },
            },
          ],
        }
      : {}),
  };

  const [total, rows] = await prisma.$transaction([
    prisma.kartuKeluarga.count({ where }),
    prisma.kartuKeluarga.findMany({
      where,
      select: {
        id: true,
        rtId: true,
        noKk: true,
        alamatJalan: true,
        blok: true,
        nomorRumah: true,
        kodePos: true,
        status: true,
        tanggalTerdaftar: true,
        rt: { select: { nomor: true, rw: { select: { kode: true } } } },
        warga: {
          where: { hubunganKeluarga: "KEPALA_KELUARGA" },
          select: { id: true, namaLengkap: true },
          take: 1,
        },
        _count: { select: { warga: { where: { status: { in: STATUS_WARGA_AKTIF } } } } },
      },
      orderBy: { tanggalTerdaftar: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const data = rows.map(({ warga, _count, noKk, ...kk }) => ({
    ...kk,
    noKk: shouldMask ? maskNoKk(noKk) : noKk,
    kepalaKeluarga: warga[0] ?? null,
    jumlahJiwa: _count.warga,
  }));

  return { data, total, page, pageSize };
}

export async function retrieveKartuKeluargaById(
  id: string,
  options?: { maskNoKk?: boolean }
) {
  const kkId = id.trim();
  if (!kkId) {
    throw new Error("KK_ID_REQUIRED");
  }

  const kk = await prisma.kartuKeluarga.findUnique({
    where: { id: kkId },
    select: {
      id: true,
      rtId: true,
      noKk: true,
      alamatJalan: true,
      blok: true,
      nomorRumah: true,
      kodePos: true,
      tanggalDikeluarkan: true,
      status: true,
      tanggalTerdaftar: true,
      dinonaktifkanPada: true,
      alasanNonaktif: true,
      rt: {
        select: {
          id: true,
          nomor: true,
          rw: { select: { id: true, kode: true, nama: true } },
        },
      },
      // NIK sengaja tidak di-select: terenkripsi, dikelola warga.service
      warga: {
        select: {
          id: true,
          namaLengkap: true,
          jenisKelamin: true,
          tanggalLahir: true,
          hubunganKeluarga: true,
          status: true,
        },
        orderBy: { tanggalLahir: "asc" },
      },
    },
  });

  if (!kk) {
    throw new Error("KK_NOT_FOUND");
  }

  return (options?.maskNoKk ?? true) ? { ...kk, noKk: maskNoKk(kk.noKk) } : kk;
}

export async function createKartuKeluarga(payload: {
  rtId: string;
  noKk: string;
  alamatJalan: string;
  blok?: string | null;
  nomorRumah: string;
  kodePos?: string | null;
  tanggalDikeluarkan?: Date | null;
  tanggalTerdaftar: Date;
}) {
  const rtId = payload.rtId.trim();
  if (!rtId) throw new Error("RT_ID_REQUIRED");

  const noKk = normalizeNoKk(payload.noKk);
  const alamatJalan = normalizeRequiredText(payload.alamatJalan, 150, "INVALID_ALAMAT");
  const nomorRumah = normalizeRequiredText(payload.nomorRumah, 20, "INVALID_NOMOR_RUMAH");
  const blok = normalizeOptionalText(payload.blok, 20, "INVALID_BLOK");
  const kodePos = normalizeOptionalText(payload.kodePos, 10, "INVALID_KODE_POS");
  const tanggalTerdaftar = normalizeDate(payload.tanggalTerdaftar, "INVALID_TANGGAL_TERDAFTAR");
  const tanggalDikeluarkan = payload.tanggalDikeluarkan
    ? normalizeDate(payload.tanggalDikeluarkan, "INVALID_TANGGAL_DIKELUARKAN")
    : null;

  await assertRtExists(rtId);

  const existing = await prisma.kartuKeluarga.findUnique({ where: { noKk } });
  if (existing) throw new Error("NO_KK_ALREADY_EXISTS");

  return await prisma.kartuKeluarga.create({
    data: {
      rtId,
      noKk,
      alamatJalan,
      blok,
      nomorRumah,
      kodePos,
      tanggalDikeluarkan,
      tanggalTerdaftar,
      status: StatusKk.AKTIF,
    },
    select: {
      id: true,
      rtId: true,
      noKk: true,
      alamatJalan: true,
      blok: true,
      nomorRumah: true,
      kodePos: true,
      status: true,
      tanggalTerdaftar: true,
    },
  });
}

export async function updateKartuKeluarga(
  id: string,
  payload: {
    rtId?: string;
    noKk?: string;
    alamatJalan?: string;
    blok?: string | null;
    nomorRumah?: string;
    kodePos?: string | null;
    tanggalDikeluarkan?: Date | null;
    tanggalTerdaftar?: Date;
  }
) {
  const kkId = id.trim();
  if (!kkId) {
    throw new Error("KK_ID_REQUIRED");
  }

  const existingKk = await prisma.kartuKeluarga.findUnique({
    where: { id: kkId },
    select: { id: true, rtId: true, noKk: true, status: true },
  });

  if (!existingKk) {
    throw new Error("KK_NOT_FOUND");
  }

  if (existingKk.status !== StatusKk.AKTIF) {
    throw new Error("KK_NOT_ACTIVE");
  }

  const data: Prisma.KartuKeluargaUncheckedUpdateInput = {};

  if (payload.rtId !== undefined) {
    const rtId = payload.rtId.trim();
    if (!rtId) throw new Error("RT_ID_REQUIRED");
    if (rtId !== existingKk.rtId) {
      await assertRtExists(rtId);
      data.rtId = rtId;
    }
  }

  if (payload.noKk !== undefined) {
    const noKk = normalizeNoKk(payload.noKk);
    if (noKk !== existingKk.noKk) {
      const duplicate = await prisma.kartuKeluarga.findFirst({
        where: { noKk, NOT: { id: kkId } },
        select: { id: true },
      });
      if (duplicate) throw new Error("NO_KK_ALREADY_EXISTS");
      data.noKk = noKk;
    }
  }

  if (payload.alamatJalan !== undefined) {
    data.alamatJalan = normalizeRequiredText(payload.alamatJalan, 150, "INVALID_ALAMAT");
  }
  if (payload.nomorRumah !== undefined) {
    data.nomorRumah = normalizeRequiredText(payload.nomorRumah, 20, "INVALID_NOMOR_RUMAH");
  }
  if (payload.blok !== undefined) {
    data.blok = normalizeOptionalText(payload.blok, 20, "INVALID_BLOK");
  }
  if (payload.kodePos !== undefined) {
    data.kodePos = normalizeOptionalText(payload.kodePos, 10, "INVALID_KODE_POS");
  }
  if (payload.tanggalDikeluarkan !== undefined) {
    data.tanggalDikeluarkan = payload.tanggalDikeluarkan
      ? normalizeDate(payload.tanggalDikeluarkan, "INVALID_TANGGAL_DIKELUARKAN")
      : null;
  }
  if (payload.tanggalTerdaftar !== undefined) {
    data.tanggalTerdaftar = normalizeDate(payload.tanggalTerdaftar, "INVALID_TANGGAL_TERDAFTAR");
  }

  return await prisma.kartuKeluarga.update({
    where: { id: kkId },
    data,
    select: {
      id: true,
      rtId: true,
      noKk: true,
      alamatJalan: true,
      blok: true,
      nomorRumah: true,
      kodePos: true,
      tanggalDikeluarkan: true,
      status: true,
      tanggalTerdaftar: true,
    },
  });
}

// KK tidak dihapus (relasi Restrict + riwayat warga); cukup dinonaktifkan.
// Aturan PRD: KK hanya bisa nonaktif bila tidak ada anggota aktif tersisa.
export async function deactivateKartuKeluarga(
  id: string,
  payload: { alasan: string; tanggal?: Date }
) {
  const kkId = id.trim();
  if (!kkId) {
    throw new Error("KK_ID_REQUIRED");
  }

  const alasanNonaktif = normalizeRequiredText(payload.alasan, 500, "ALASAN_REQUIRED");
  const tanggal = normalizeDate(payload.tanggal ?? new Date(), "INVALID_TANGGAL");

  const existingKk = await prisma.kartuKeluarga.findUnique({
    where: { id: kkId },
    select: { id: true, status: true },
  });

  if (!existingKk) {
    throw new Error("KK_NOT_FOUND");
  }

  if (existingKk.status === StatusKk.NONAKTIF) {
    throw new Error("KK_ALREADY_INACTIVE");
  }

  const activeMembers = await prisma.warga.count({
    where: { kkId, status: { in: STATUS_WARGA_AKTIF } },
  });
  if (activeMembers > 0) {
    throw new Error("KK_HAS_ACTIVE_MEMBERS");
  }

  return await prisma.kartuKeluarga.update({
    where: { id: kkId },
    data: {
      status: StatusKk.NONAKTIF,
      dinonaktifkanPada: tanggal,
      alasanNonaktif,
    },
    select: {
      id: true,
      status: true,
      dinonaktifkanPada: true,
      alasanNonaktif: true,
    },
  });
}

export async function reactivateKartuKeluarga(id: string) {
  const kkId = id.trim();
  if (!kkId) {
    throw new Error("KK_ID_REQUIRED");
  }

  const existingKk = await prisma.kartuKeluarga.findUnique({
    where: { id: kkId },
    select: { id: true, status: true },
  });

  if (!existingKk) {
    throw new Error("KK_NOT_FOUND");
  }

  if (existingKk.status === StatusKk.AKTIF) {
    throw new Error("KK_ALREADY_ACTIVE");
  }

  return await prisma.kartuKeluarga.update({
    where: { id: kkId },
    data: {
      status: StatusKk.AKTIF,
      dinonaktifkanPada: null,
      alasanNonaktif: null,
    },
    select: {
      id: true,
      noKk: true,
      status: true,
      dinonaktifkanPada: true,
      alasanNonaktif: true,
    },
  });
}