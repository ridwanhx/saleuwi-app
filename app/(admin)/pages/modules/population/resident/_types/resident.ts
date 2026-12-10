import type {
  GOLONGAN_DARAH_OPTIONS,
  HUBUNGAN_KELUARGA_OPTIONS,
  JENIS_KELAMIN_OPTIONS,
  KEWARGANEGARAAN_OPTIONS,
  STATUS_FILTER_OPTIONS,
  STATUS_OPTIONS,
  STATUS_PERKAWINAN_OPTIONS,
} from "../_constants/resident";

export type ResidentStatus = (typeof STATUS_OPTIONS)[number]["id"];
export type StatusFilterId = (typeof STATUS_FILTER_OPTIONS)[number]["id"];
export type JenisKelamin = (typeof JENIS_KELAMIN_OPTIONS)[number]["id"];
export type GolonganDarah = (typeof GOLONGAN_DARAH_OPTIONS)[number]["id"];
export type StatusPerkawinan = (typeof STATUS_PERKAWINAN_OPTIONS)[number]["id"];
export type HubunganKeluarga = (typeof HUBUNGAN_KELUARGA_OPTIONS)[number]["id"];
export type Kewarganegaraan = (typeof KEWARGANEGARAAN_OPTIONS)[number]["id"];

/** Baris pada daftar warga (NIK sudah dimasking oleh API). */
export type Resident = {
  id: string;
  kkId: string;
  nik: string;
  namaLengkap: string;
  jenisKelamin: JenisKelamin;
  tanggalLahir: string;
  hubunganKeluarga: HubunganKeluarga;
  status: ResidentStatus;
  statusSejak: string;
};

export type ListMeta = { total: number; page: number; pageSize: number };

export type ResidentListParams = {
  search?: string;
  status?: ResidentStatus;
  kkId?: string;
  kkStatus?: "AKTIF" | "NONAKTIF";
  page: number;
  pageSize: number;
};

/** Data detail (JSON dari GET /api/resident/[id]) yang dipakai untuk mengisi form edit. */
export type ResidentEditData = {
  namaLengkap: string;
  jenisKelamin: JenisKelamin;
  tempatLahir: string;
  tanggalLahir: string;
  golonganDarah: GolonganDarah | null;
  statusPerkawinan: StatusPerkawinan;
  tanggalPerkawinan: string | null;
  hubunganKeluarga: HubunganKeluarga;
  kewarganegaraan: Kewarganegaraan;
  noPaspor: string | null;
  noKitap: string | null;
  namaAyah: string | null;
  namaIbu: string | null;
  noHp: string | null;
  agama: { id: number };
  pendidikan: { id: number } | null;
  pekerjaan: { id: number } | null;
};

/** Nilai mentah form (string, belum di-trim). Select opsional "" = kosong. */
export type ResidentFormValues = {
  kkId: string;
  nik: string;
  namaLengkap: string;
  jenisKelamin: JenisKelamin;
  tempatLahir: string;
  tanggalLahir: string;
  agamaId: string;
  pendidikanId: string;
  pekerjaanId: string;
  golonganDarah: GolonganDarah | "";
  statusPerkawinan: StatusPerkawinan;
  tanggalPerkawinan: string;
  hubunganKeluarga: HubunganKeluarga;
  kewarganegaraan: Kewarganegaraan;
  noPaspor: string;
  noKitap: string;
  namaAyah: string;
  namaIbu: string;
  noHp: string;
  status: ResidentStatus;
  statusSejak: string;
};

export type FormMode = "create" | "update";

/** Body PATCH /api/resident/[id]; `nik` hanya dikirim bila diisi. */
export type ResidentUpdatePayload = {
  nik?: string;
  namaLengkap: string;
  jenisKelamin: JenisKelamin;
  tempatLahir: string;
  tanggalLahir: string;
  agamaId: number;
  pendidikanId: number | null;
  pekerjaanId: number | null;
  golonganDarah: GolonganDarah | null;
  statusPerkawinan: StatusPerkawinan;
  tanggalPerkawinan: string | null;
  hubunganKeluarga: HubunganKeluarga;
  kewarganegaraan: Kewarganegaraan;
  noPaspor: string | null;
  noKitap: string | null;
  namaAyah: string | null;
  namaIbu: string | null;
  noHp: string | null;
};

/** Body POST /api/resident. */
export type ResidentCreatePayload = ResidentUpdatePayload & {
  kkId: string;
  nik: string;
  status: ResidentStatus;
  statusSejak: string;
};

/** Body POST /api/resident/[id]/status. */
export type StatusChangePayload = {
  status: ResidentStatus;
  tanggalEfektif: string;
  keterangan: string | null;
  alamatTujuan: string | null;
  kepalaBaruId?: string;
};

export type RefItem = { id: number; nama: string };
export type References = { agama: RefItem[]; pendidikan: RefItem[]; pekerjaan: RefItem[] };
/** References + pesan error bila gagal dimuat (null = tidak ada masalah). */
export type ReferencesState = References & { error: string | null };

/** Baris dari GET /api/civil-registry (dipakai sebagai pilihan KK saat tambah warga). */
export type KkOption = {
  id: string;
  noKk: string;
  alamatJalan: string;
  nomorRumah: string;
  kepalaKeluarga: { namaLengkap: string } | null;
};

export type FeedbackBanner = {
  type: "success" | "error";
  text: string;
};

export type ResidentKkGroup = {
  kkId: string;
  noKk: string;
  alamatJalan: string;
  nomorRumah: string;
  rt: { id: string; nomor: number; nama: string | null };
  statusKk: string;
  kepalaKeluarga: { id: string; namaLengkap: string } | null;
  jumlahAnggota: number;
  anggota: Resident[];
};

export type KkStatusFilterId = "ALL" | "AKTIF" | "NONAKTIF";