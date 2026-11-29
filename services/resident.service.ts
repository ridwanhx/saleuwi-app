import prisma from "@/lib/prisma";
import { decryptNik, encryptNik, hashNik } from "@/lib/nik-crypto";
import {
  GolonganDarah,
  HubunganKeluarga,
  JenisKelamin,
  Kewarganegaraan,
  Prisma,
  StatusKk,
  StatusPerkawinan,
  StatusWarga,
} from "@/app/generated/prisma/client";
import {
  normalizeDate,
  normalizeOptionalText,
  normalizeRequiredText,
} from "./civil-registry/_lib";

const NIK_REGEX = /^\d{16}$/;
const NO_HP_REGEX = /^\+?\d{8,15}$/;
const STATUS_AKTIF: StatusWarga[] = [StatusWarga.TETAP, StatusWarga.KONTRAK];
const STATUS_KELUAR: StatusWarga[] = [StatusWarga.PINDAH, StatusWarga.MENINGGAL];

export type WargaProfile = {
  namaLengkap: string;
  jenisKelamin: JenisKelamin;
  tempatLahir: string;
  tanggalLahir: Date;
  agamaId: number;
  pendidikanId: number | null;
  pekerjaanId: number | null;
  golonganDarah: GolonganDarah | null;
  statusPerkawinan: StatusPerkawinan;
  tanggalPerkawinan: Date | null;
  hubunganKeluarga: HubunganKeluarga;
  kewarganegaraan: Kewarganegaraan;
  noPaspor: string | null;
  noKitap: string | null;
  namaAyah: string | null;
  namaIbu: string | null;
  noHp: string | null;
};

// KP-11: NIK dimasking default (tampil 4 digit terakhir)
const maskNik = (nik: string) => "*".repeat(12) + nik.slice(-4);

function normalizeNik(raw: string): string {
  const cleaned = raw.trim();
  if (!NIK_REGEX.test(cleaned)) throw new Error("INVALID_NIK_FORMAT");
  return cleaned;
}

// Validasi field profil; hanya field yang dikirim yang diproses (dipakai create & update).
function normalizeProfile(p: Partial<WargaProfile>): Prisma.WargaUncheckedUpdateInput {
  const req = (v: string | undefined, max: number, code: string) =>
    v === undefined ? undefined : normalizeRequiredText(v, max, code);
  const opt = (v: string | null | undefined, max: number, code: string) =>
    v === undefined ? undefined : normalizeOptionalText(v, max, code);

  const tanggalLahir = p.tanggalLahir && normalizeDate(p.tanggalLahir, "INVALID_TANGGAL_LAHIR");
  if (tanggalLahir && tanggalLahir > new Date()) throw new Error("INVALID_TANGGAL_LAHIR");

  const noHp = opt(p.noHp, 20, "INVALID_NO_HP");
  if (noHp && !NO_HP_REGEX.test(noHp)) throw new Error("INVALID_NO_HP");

  return {
    namaLengkap: req(p.namaLengkap, 150, "INVALID_NAMA"),
    tempatLahir: req(p.tempatLahir, 100, "INVALID_TEMPAT_LAHIR"),
    tanggalLahir,
    tanggalPerkawinan:
      p.tanggalPerkawinan && normalizeDate(p.tanggalPerkawinan, "INVALID_TANGGAL_PERKAWINAN"),
    noHp,
    noPaspor: opt(p.noPaspor, 30, "INVALID_NO_PASPOR"),
    noKitap: opt(p.noKitap, 30, "INVALID_NO_KITAP"),
    namaAyah: opt(p.namaAyah, 150, "INVALID_NAMA_AYAH"),
    namaIbu: opt(p.namaIbu, 150, "INVALID_NAMA_IBU"),
    // enum & id: sudah bertipe; validasi bentuk dilakukan Zod di action layer
    jenisKelamin: p.jenisKelamin,
    agamaId: p.agamaId,
    pendidikanId: p.pendidikanId,
    pekerjaanId: p.pekerjaanId,
    golonganDarah: p.golonganDarah,
    statusPerkawinan: p.statusPerkawinan,
    hubunganKeluarga: p.hubunganKeluarga,
    kewarganegaraan: p.kewarganegaraan,
  };
}

// Constraint DB sebagai sumber kebenaran (race-safe): NIK duplikat & FK referensi (agama/pendidikan/pekerjaan)
async function mapDbError<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2002") throw new Error("NIK_ALREADY_EXISTS");
      if (e.code === "P2003") throw new Error("REF_NOT_FOUND");
    }
    throw e;
  }
}

async function assertKkAktif(kkId: string) {
  const kk = await prisma.kartuKeluarga.findUnique({ where: { id: kkId }, select: { status: true } });
  if (!kk) throw new Error("KK_NOT_FOUND");
  if (kk.status !== StatusKk.AKTIF) throw new Error("KK_NOT_ACTIVE");
}

// ponytail: cek-lalu-tulis, bukan atomik. Bila 2 sekretaris input bersamaan, tambahkan partial unique index (migrasi SQL kustom).
async function assertNoActiveHead(kkId: string, exceptId?: string) {
  const n = await prisma.warga.count({
    where: {
      kkId,
      hubunganKeluarga: HubunganKeluarga.KEPALA_KELUARGA,
      status: { in: STATUS_AKTIF },
      ...(exceptId ? { NOT: { id: exceptId } } : {}),
    },
  });
  if (n > 0) throw new Error("KK_ALREADY_HAS_KEPALA");
}

export async function retrieveWarga(options?: {
  rtId?: string;
  kkId?: string;
  status?: StatusWarga;
  search?: string; // nama, NIK (16 digit, exact), atau no. KK
  page?: number;
  pageSize?: number;
  maskNik?: boolean; // default true
}) {
  const page = Math.max(1, Math.floor(options?.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(options?.pageSize ?? 20)));
  const search = options?.search?.trim();
  const shouldMask = options?.maskNik ?? true;

  const where: Prisma.WargaWhereInput = {
    ...(options?.rtId ? { kartuKeluarga: { rtId: options.rtId } } : {}),
    ...(options?.kkId ? { kkId: options.kkId } : {}),
    ...(options?.status ? { status: options.status } : {}),
    ...(search
      ? {
          OR: [
            { namaLengkap: { contains: search, mode: "insensitive" } },
            { kartuKeluarga: { noKk: { contains: search } } },
            // NIK terenkripsi: dicari lewat hash, jadi hanya exact match
            ...(NIK_REGEX.test(search) ? [{ nikHash: hashNik(search) }] : []),
          ],
        }
      : {}),
  };

  const [total, rows] = await prisma.$transaction([
    prisma.warga.count({ where }),
    prisma.warga.findMany({
      where,
      select: {
        id: true,
        kkId: true,
        nikEnc: true,
        namaLengkap: true,
        jenisKelamin: true,
        tanggalLahir: true,
        hubunganKeluarga: true,
        status: true,
        statusSejak: true,
      },
      orderBy: { namaLengkap: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const data = rows.map(({ nikEnc, ...w }) => {
    const nik = decryptNik(nikEnc);
    return { ...w, nik: shouldMask ? maskNik(nik) : nik };
  });

  return { data, total, page, pageSize };
}

export async function retrieveWargaById(id: string, options?: { maskNik?: boolean }) {
  const wargaId = id.trim();
  if (!wargaId) throw new Error("WARGA_ID_REQUIRED");

  const warga = await prisma.warga.findUnique({
    where: { id: wargaId },
    select: {
      id: true,
      kkId: true,
      nikEnc: true,
      namaLengkap: true,
      jenisKelamin: true,
      tempatLahir: true,
      tanggalLahir: true,
      golonganDarah: true,
      statusPerkawinan: true,
      tanggalPerkawinan: true,
      hubunganKeluarga: true,
      kewarganegaraan: true,
      noPaspor: true,
      noKitap: true,
      namaAyah: true,
      namaIbu: true,
      noHp: true,
      status: true,
      statusSejak: true,
      agama: { select: { id: true, nama: true } },
      pendidikan: { select: { id: true, nama: true } },
      pekerjaan: { select: { id: true, nama: true } },
      kartuKeluarga: { select: { id: true, rtId: true, status: true } },
      riwayatStatus: {
        select: {
          id: true,
          statusLama: true,
          statusBaru: true,
          tanggalEfektif: true,
          keterangan: true,
          alamatTujuan: true,
        },
        orderBy: { tanggalEfektif: "desc" },
      },
    },
  });

  if (!warga) throw new Error("WARGA_NOT_FOUND");

  const { nikEnc, ...rest } = warga;
  const nik = decryptNik(nikEnc);
  return { ...rest, nik: (options?.maskNik ?? true) ? maskNik(nik) : nik };
}

export async function createWarga(
  payload: Partial<WargaProfile> &
    Pick<
      WargaProfile,
      | "namaLengkap"
      | "jenisKelamin"
      | "tempatLahir"
      | "tanggalLahir"
      | "agamaId"
      | "statusPerkawinan"
      | "hubunganKeluarga"
    > & {
      kkId: string;
      nik: string;
      status: StatusWarga; // TETAP | KONTRAK
      statusSejak: Date;
      dicatatOleh: string; // user id pencatat (untuk riwayat)
    }
) {
  const kkId = payload.kkId.trim();
  if (!kkId) throw new Error("KK_ID_REQUIRED");
  const dicatatOleh = payload.dicatatOleh.trim();
  if (!dicatatOleh) throw new Error("PENCATAT_REQUIRED");
  if (!STATUS_AKTIF.includes(payload.status)) throw new Error("INVALID_STATUS_AWAL");

  const nik = normalizeNik(payload.nik);
  const statusSejak = normalizeDate(payload.statusSejak, "INVALID_STATUS_SEJAK");
  const profile = normalizeProfile(payload);

  await assertKkAktif(kkId);
  if (payload.hubunganKeluarga === HubunganKeluarga.KEPALA_KELUARGA) {
    await assertNoActiveHead(kkId);
  }

  return await mapDbError(() =>
    prisma.warga.create({
      // cast: profile bertipe UpdateInput, field wajib sudah dijamin oleh tipe payload
      data: {
        ...profile,
        kkId,
        nikEnc: encryptNik(nik),
        nikHash: hashNik(nik),
        status: payload.status,
        statusSejak,
        riwayatStatus: {
          create: { statusLama: null, statusBaru: payload.status, tanggalEfektif: statusSejak, dicatatOleh },
        },
      } as Prisma.WargaUncheckedCreateInput,
      select: {
        id: true,
        kkId: true,
        namaLengkap: true,
        hubunganKeluarga: true,
        status: true,
        statusSejak: true,
      },
    })
  );
}

// Tidak mengubah status & KK. Status -> changeStatusWarga. Pindah KK -> alur mutasi (KP-10), belum dibuat.
export async function updateWarga(id: string, payload: Partial<WargaProfile> & { nik?: string }) {
  const wargaId = id.trim();
  if (!wargaId) throw new Error("WARGA_ID_REQUIRED");

  const existing = await prisma.warga.findUnique({
    where: { id: wargaId },
    select: { kkId: true, status: true, hubunganKeluarga: true },
  });
  if (!existing) throw new Error("WARGA_NOT_FOUND");
  if (!STATUS_AKTIF.includes(existing.status)) throw new Error("WARGA_NOT_ACTIVE");

  const data = normalizeProfile(payload);

  if (payload.nik !== undefined) {
    const nik = normalizeNik(payload.nik);
    data.nikEnc = encryptNik(nik);
    data.nikHash = hashNik(nik);
  }

  if (
    payload.hubunganKeluarga === HubunganKeluarga.KEPALA_KELUARGA &&
    existing.hubunganKeluarga !== HubunganKeluarga.KEPALA_KELUARGA
  ) {
    await assertNoActiveHead(existing.kkId, wargaId);
  }

  return await mapDbError(() =>
    prisma.warga.update({
      where: { id: wargaId },
      data,
      select: {
        id: true,
        kkId: true,
        namaLengkap: true,
        jenisKelamin: true,
        tanggalLahir: true,
        hubunganKeluarga: true,
        status: true,
      },
    })
  );
}

// "Hapus" warga = ubah status (soft delete, PRD 7.1): data tidak pernah dihapus, riwayat tercatat.
// Kepala keluarga yang keluar & masih ada anggota aktif -> wajib kepalaBaruId. Bila tidak ada anggota
// tersisa, KK dinonaktifkan terpisah lewat deactivateKartuKeluarga.
export async function changeStatusWarga(
  id: string,
  payload: {
    status: StatusWarga;
    tanggalEfektif: Date;
    dicatatOleh: string;
    keterangan?: string | null;
    alamatTujuan?: string | null; // untuk PINDAH
    berkasId?: string | null; // surat pindah / akta kematian
    kepalaBaruId?: string; // anggota KK yang sama, wajib bila kepala keluarga keluar
  }
) {
  const wargaId = id.trim();
  if (!wargaId) throw new Error("WARGA_ID_REQUIRED");
  const dicatatOleh = payload.dicatatOleh.trim();
  if (!dicatatOleh) throw new Error("PENCATAT_REQUIRED");

  const tanggalEfektif = normalizeDate(payload.tanggalEfektif, "INVALID_TANGGAL_EFEKTIF");
  const keterangan = normalizeOptionalText(payload.keterangan, 1000, "INVALID_KETERANGAN");
  const alamatTujuan = normalizeOptionalText(payload.alamatTujuan, 500, "INVALID_ALAMAT_TUJUAN");

  const warga = await prisma.warga.findUnique({
    where: { id: wargaId },
    select: { kkId: true, status: true, hubunganKeluarga: true },
  });
  if (!warga) throw new Error("WARGA_NOT_FOUND");
  if (warga.status === StatusWarga.MENINGGAL) throw new Error("WARGA_DECEASED");
  if (warga.status === payload.status) throw new Error("STATUS_UNCHANGED");

  const isHead = warga.hubunganKeluarga === HubunganKeluarga.KEPALA_KELUARGA;
  const keluar = STATUS_KELUAR.includes(payload.status);

  if (!keluar) {
    // kembali aktif (mis. PINDAH -> TETAP): KK harus aktif dan tidak boleh ada kepala ganda
    await assertKkAktif(warga.kkId);
    if (isHead) await assertNoActiveHead(warga.kkId, wargaId);
  }

  const mustReplaceHead =
    keluar &&
    isHead &&
    STATUS_AKTIF.includes(warga.status) &&
    (await prisma.warga.count({
      where: { kkId: warga.kkId, status: { in: STATUS_AKTIF }, NOT: { id: wargaId } },
    })) > 0;
  if (mustReplaceHead && !payload.kepalaBaruId) throw new Error("KEPALA_BARU_REQUIRED");

  return await prisma.$transaction(async (tx) => {
    if (mustReplaceHead) {
      const promoted = await tx.warga.updateMany({
        where: {
          id: payload.kepalaBaruId,
          kkId: warga.kkId,
          status: { in: STATUS_AKTIF },
          NOT: { id: wargaId },
        },
        data: { hubunganKeluarga: HubunganKeluarga.KEPALA_KELUARGA },
      });
      if (promoted.count !== 1) throw new Error("KEPALA_BARU_INVALID"); // rollback otomatis
    }

    // ponytail: event warga.status_changed (PRD bag. 8) belum ada konsumen; panggil hook modul iuran di sini nanti.
    return await tx.warga.update({
      where: { id: wargaId },
      data: {
        status: payload.status,
        statusSejak: tanggalEfektif,
        // kepala lama diturunkan agar KK tak punya dua kepala (list KK mengambil 1 kepala)
        ...(mustReplaceHead ? { hubunganKeluarga: HubunganKeluarga.LAINNYA } : {}),
        riwayatStatus: {
          create: {
            statusLama: warga.status,
            statusBaru: payload.status,
            tanggalEfektif,
            keterangan,
            alamatTujuan,
            berkasId: payload.berkasId || null,
            dicatatOleh,
          },
        },
      },
      select: { id: true, kkId: true, status: true, statusSejak: true, hubunganKeluarga: true },
    });
  });
}