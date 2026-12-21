import type {
  BILL_STATUSES,
  BILL_STATUS_FILTER_OPTIONS,
  BILL_TABS,
  STOP_REASONS,
  SUBSCRIPTION_STATUSES,
  SUBSCRIPTION_STATUS_FILTER_OPTIONS,
} from "../_constants/bills";

export type BillStatus = (typeof BILL_STATUSES)[number];
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];
export type StopReason = (typeof STOP_REASONS)[number];
export type BillTabId = (typeof BILL_TABS)[number]["id"];
export type BillStatusFilterId = (typeof BILL_STATUS_FILTER_OPTIONS)[number]["id"];
export type SubscriptionStatusFilterId = (typeof SUBSCRIPTION_STATUS_FILTER_OPTIONS)[number]["id"];

export type KartuKeluargaSummary = {
  id: string;
  noKk: string;
  alamatJalan: string | null;
  nomorRumah: string | null;
  rt: { id: string; nomor: number | string };
  kepalaKeluarga: { id: string; namaLengkap: string } | null;
};

export type DuesTypeRef = { id: string; kode: string; nama: string };

export type Bill = {
  id: string;
  kkId: string;
  jenisIuranId: string;
  periode: string;
  nominal: number;
  jatuhTempo: string;
  status: BillStatus | string;
  lunasPada: string | null;
  dihentikanPada: string | null;
  alasanHenti: string | null;
  jenisIuran: DuesTypeRef;
  kartuKeluarga: KartuKeluargaSummary;
};

export type Subscription = {
  id: string;
  kkId: string;
  jenisIuranId: string;
  tarifIuranId: string;
  tanggalMulai: string;
  tanggalBerhenti: string | null;
  status: SubscriptionStatus | string;
  alasanBerhenti: StopReason | null;
  jenisIuran: DuesTypeRef;
  tarifIuran: { id: string; namaKategori: string; nominal: number };
  kartuKeluarga: KartuKeluargaSummary;
};

export type Tariff = {
  id: string;
  namaKategori: string;
  nominal: number;
  berlakuMulai: string;
  berlakuSampai: string | null;
};

/** Item dari /api/finance/dues-types — dipakai untuk filter, pilihan RT, dan pilihan tarif. */
export type DuesTypeOption = DuesTypeRef & {
  rtId: string;
  isAktif: boolean;
  rt: { id: string; nomor: number | string; rw: { id: string; kode: string } };
  tarifIuran: Tariff[];
};

export type ListQuery = {
  status?: string;
  periode?: string;
  jenisIuranId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
};

export type GenerateBillsPayload = {
  rtId: string;
  periode: string;
  jenisIuranId?: string;
  jatuhTempo?: string;
};

export type SubscribePayload = {
  kkId: string;
  jenisIuranId: string;
  tarifIuranId: string;
  tanggalMulai: string;
};

export type StopSubscriptionPayload = {
  tanggalBerhenti?: string;
  alasan?: StopReason;
};

export type FeedbackBanner = {
  type: "success" | "error";
  text: string;
};

export type KkOption = {
  id: string;
  noKk: string;
  kepalaKeluarga?: { id?: string, namaLengkap: string } | null;
  rt?: { id?: string; nomor?: number | string } | null;
};