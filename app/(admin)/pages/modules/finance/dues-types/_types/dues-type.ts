import type {
  DUES_TYPE_STATUSES,
  STATUS_FILTER_OPTIONS,
  TARIFF_STATUS_META,
} from "../_constants/dues-type";

export type DuesTypeStatus = (typeof DUES_TYPE_STATUSES)[number];
export type StatusFilterId = (typeof STATUS_FILTER_OPTIONS)[number]["id"];
export type TariffStatus = keyof typeof TARIFF_STATUS_META;
export type FormMode = "create" | "edit";

export type Tariff = {
  id: string;
  namaKategori: string;
  nominal: number;
  berlakuMulai: string;
  berlakuSampai: string | null;
};

export type DuesTypeRt = {
  id: string;
  nomor: number;
  rw: { id: string; kode: string };
};

export type DuesType = {
  id: string;
  rtId: string;
  kode: string;
  nama: string;
  isAktif: boolean;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
  rt: DuesTypeRt;
  tarifIuran: Tariff[];
  jumlahLanggananAktif: number;
};

export type RtOption = { id: string; label: string };

/** Body request ke /api/finance/dues-types/[id]/tariffs (juga dipakai sebagai tarifAwal). */
export type TariffPayload = {
  namaKategori: string;
  nominal: number;
  berlakuMulai: string;
  berlakuSampai?: string;
};

/** Body request create ke /api/finance/dues-types. */
export type DuesTypePayload = {
  rtId: string;
  kode: string;
  nama: string;
  isAktif: boolean;
  tarifAwal?: TariffPayload;
};

/** Body request PATCH; RT tidak bisa dipindah. */
export type DuesTypeUpdatePayload = Pick<DuesTypePayload, "kode" | "nama" | "isAktif">;

/** Nilai mentah form (string, belum di-trim). */
export type TariffFormValues = {
  namaKategori: string;
  nominal: string;
  berlakuMulai: string;
  berlakuSampai: string;
};

export type DuesTypeFormValues = {
  rtId: string;
  kode: string;
  nama: string;
  status: DuesTypeStatus;
  tarif: TariffFormValues;
};

export type FeedbackBanner = {
  type: "success" | "error";
  text: string;
};
