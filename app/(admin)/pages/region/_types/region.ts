/** Bentuk data dari retrieveRws() di region.service. */
export type Rw = {
  id: string;
  kode: string;
  nama: string;
  kelurahan: string;
  kecamatan: string;
  kotaKabupaten: string;
  provinsi: string;
  createdAt?: string;
  updatedAt?: string;
  /** Hanya ada di list (retrieveRws); create/update tidak mengembalikannya. */
  _count?: { rt: number; userRoles: number };
};

/** Bentuk data dari retrieveRts() di region.service. */
export type Rt = {
  id: string;
  rwId: string;
  nomor: number;
  nama: string | null;
  createdAt?: string;
  updatedAt?: string;
  rw?: { id: string; kode: string; nama: string; kelurahan: string; kecamatan: string };
  _count?: { kartuKeluarga: number; userRoles: number; settings: number };
};

/** Body request ke /api/regions/rw. */
export type RwPayload = {
  kode: string;
  nama: string;
  kelurahan: string;
  kecamatan: string;
  kotaKabupaten: string;
  provinsi: string;
};

/** Body request ke /api/regions/rt. */
export type RtPayload = { rwId: string; nomor: number; nama: string | null };

/** Nilai mentah form (string, belum di-trim). */
export type RwFormValues = RwPayload;
export type RtFormValues = { rwId: string; nomor: string; nama: string };

export type FeedbackBanner = { type: "success" | "error"; text: string };
