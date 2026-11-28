import type { retrieveKartuKeluargaById } from "@/services/civil-registry/retrieve-civil-registry-by-id";
import type {
  KK_STATUSES,
  STATUS_FILTER_OPTIONS,
} from "../_constants/civil-registry";

export type KkStatus = (typeof KK_STATUSES)[number];
export type StatusFilterId = (typeof STATUS_FILTER_OPTIONS)[number]["id"];

/** Satu baris dari GET /api/civil-registry (noKk sudah dimasking oleh service). */
export type KartuKeluarga = {
  id: string;
  rtId: string;
  noKk: string;
  alamatJalan: string;
  blok: string | null;
  nomorRumah: string;
  kodePos: string | null;
  tanggalDikeluarkan: string | null;
  tanggalTerdaftar: string;
  status: KkStatus | string;
  rt: { nomor: number; rw: { kode: string } } | null;
  kepalaKeluarga: { id: string; namaLengkap: string } | null;
  jumlahJiwa: number;
};

export type KkListMeta = { total: number; page: number; pageSize: number };

/** Opsi RT untuk <select> form. Sesuaikan dengan respons endpoint RT Anda. */
export type RtOption = {
  id: string;
  nomor: number;
  rw?: { kode?: string | null; nama?: string | null } | null;
};

/** Body request create/update ke /api/civil-registry. Tanggal: "YYYY-MM-DD". */
export type KkPayload = {
  rtId: string;
  /** Opsional saat edit: dihilangkan bila kosong (nomor KK tampil ter-masking). */
  noKk?: string;
  alamatJalan: string;
  blok: string | null;
  nomorRumah: string;
  kodePos: string | null;
  tanggalDikeluarkan: string | null;
  tanggalTerdaftar: string;
};

/** Nilai mentah form (string, belum di-trim). */
export type KkFormValues = {
  rtId: string;
  noKk: string;
  alamatJalan: string;
  blok: string;
  nomorRumah: string;
  kodePos: string;
  tanggalDikeluarkan: string;
  tanggalTerdaftar: string;
};

export type FeedbackBanner = {
  type: "success" | "error";
  text: string;
};

export type KartuKeluargaDetail = Awaited<
  ReturnType<typeof retrieveKartuKeluargaById>
>;
