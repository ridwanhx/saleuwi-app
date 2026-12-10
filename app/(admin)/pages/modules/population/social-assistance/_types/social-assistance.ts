import type { RECIPIENT_STATUSES } from "../_constants/social-assistance";

export type RecipientStatus = (typeof RECIPIENT_STATUSES)[number];
export type StatusFilterId = "ALL" | RecipientStatus;

export type PageMeta = { total: number; page: number; pageSize: number };

export type FeedbackBanner = {
  type: "success" | "error";
  text: string;
};

/* ---------- Program ---------- */

export type Program = {
  id: string;
  nama: string | null;
  penyelenggara: string | null;
  deskripsi: string | null;
  isAktif: boolean;
  /** Hanya ada pada response list. */
  _count?: { penerima: number };
};

/** Body request create/update ke /api/social-assistance/programs. */
export type ProgramPayload = {
  nama: string;
  penyelenggara: string | null;
  deskripsi: string | null;
  isAktif: boolean;
};

export type ProgramFormValues = {
  nama: string;
  penyelenggara: string;
  deskripsi: string;
  isAktif: boolean;
};

/* ---------- Penerima ---------- */

export type Recipient = {
  id: string;
  programBansosId: string;
  kkId: string;
  periodeMulai: string;
  periodeSelesai: string | null;
  status: RecipientStatus | string;
  noReferensi: string | null;
  berkasId: string | null;
  catatan: string | null;
  program: {
    id: string;
    nama: string | null;
    penyelenggara: string | null;
    isAktif: boolean;
  };
  familyCard: {
    id: string;
    noKk: string;
    alamatJalan: string;
    nomorRumah: string;
    status: string;
    rt: { id: string; nomor: string | number; nama: string | null; rwId: string };
    headOfFamily: { id: string; namaLengkap: string } | null;
  };
  attachment: { id: string; namaAsli: string; mimeType: string; ukuranBytes: number } | null;
};

/** Body request create/update ke /api/social-assistance/recipients (PATCH mengabaikan programBansosId & kkId). */
export type RecipientPayload = {
  programBansosId: string;
  kkId: string;
  periodeMulai: string;
  periodeSelesai: string | null;
  status: RecipientStatus;
  noReferensi: string | null;
  berkasId: string | null;
  catatan: string | null;
};

/** Nilai mentah form (string, belum di-trim). */
export type RecipientFormValues = {
  programBansosId: string;
  kkId: string;
  periodeMulai: string;
  periodeSelesai: string;
  status: RecipientStatus;
  noReferensi: string;
  berkasId: string;
  berkasName: string;
  catatan: string;
};

export type RecipientQuery = {
  page: number;
  pageSize: number;
  search?: string;
  programBansosId?: string;
  status?: RecipientStatus;
};

export type FamilyCardOption = {
  id: string;
  noKk: string;
  alamatJalan: string;
  nomorRumah: string;
  kepalaKeluarga: { id: string; namaLengkap: string } | null;
};