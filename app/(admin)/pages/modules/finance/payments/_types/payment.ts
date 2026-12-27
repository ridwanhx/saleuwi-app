import type {
  PAYABLE_METHODS,
  PAYMENT_STATUSES,
  STATUS_FILTER_OPTIONS,
} from "../_constants/payment";

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export type PayableMethod = (typeof PAYABLE_METHODS)[number]["id"];
export type StatusFilterId = (typeof STATUS_FILTER_OPTIONS)[number]["id"];
export type VerifyDecision = "APPROVE" | "REJECT";

export type PaymentKk = {
  id: string;
  noKk: string;
  alamatJalan: string | null;
  nomorRumah: string | null;
  rt: { id: string; nomor: number };
  kepalaKeluarga: { id: string; namaLengkap: string } | null;
};

export type PaymentItem = {
  tagihanId: string;
  periode: string;
  jenisIuran: { kode: string; nama: string };
  nominalDialokasikan: number;
};

export type PaymentManual = {
  berkasId: string;
  bankPengirim: string | null;
  namaPengirim: string | null;
  tanggalTransfer: string;
  berkas: { id: string; namaAsli: string; mimeType: string };
};

export type Payment = {
  id: string;
  kkId: string;
  metode: string;
  status: PaymentStatus | string;
  totalBayar: number;
  biayaLayanan: number;
  dibayarPada: string | null;
  diverifikasiPada: string | null;
  catatanVerifikasi: string | null;
  createdAt: string;
  kartuKeluarga: PaymentKk;
  manual: PaymentManual | null;
  midtrans?: {
    orderId: string;
    qrUrl: string | null;
    expiryTime: string;
  } | null;
  items: PaymentItem[];
};

/** Tagihan BELUM_BAYAR dari GET /api/finance/bills. */
export type PayableBill = {
  id: string;
  kkId: string;
  periode: string;
  nominal: number;
  jatuhTempo: string;
  jenisIuran: { id: string; kode: string; nama: string };
  kartuKeluarga: PaymentKk;
};

export type PaymentMeta = { total: number; page: number; pageSize: number };

export type QrisResult = {
  id: string;
  totalBayar: number;
  midtrans: {
    orderId: string;
    qrString: string | null;
    qrUrl: string | null;
    expiryTime: string;
  } | null;
};

/** Nilai mentah form transfer manual (string, belum di-trim). */
export type ManualFormValues = {
  bankPengirim: string;
  namaPengirim: string;
  tanggalTransfer: string;
};

export type ManualPaymentPayload = {
  kkId: string;
  tagihanIds: string[];
  berkasId: string;
  tanggalTransfer: string;
  bankPengirim: string | null;
  namaPengirim: string | null;
};

export type FeedbackBanner = {
  type: "success" | "error";
  text: string;
};

export type PaymentDetail = Payment & {
  midtrans: {
    orderId: string;
    transactionId: string | null;
    paymentType: string;
    grossAmount: number;
    transactionStatus: string;
    fraudStatus: string | null;
    qrString: string | null;
    qrUrl: string | null;
    expiryTime: string;
    settlementTime: string | null;
  } | null;
  transaksiKas: {
    id: string;
    tanggal: string;
    nominal: number;
    deskripsi: string;
  } | null;
};

export type PaymentTableProps = {
  payments: Payment[];
  loading: boolean;
  hasActiveFilter: boolean;
  canVerify: boolean;
  onVerify: (payment: Payment) => void;
  onPay: (payment: Payment) => void;
  onResetFilters: () => void;
};

export type MonthPaymentGroup = {
  key: string; // YYYY-MM
  year: string; // YYYY
  label: string; // contoh: "Desember 2026"
  isCurrent: boolean;
  pendingCount: number;
  successCount: number;
  successTotal: number;
  items: Payment[];
};

export type YearPaymentGroup = {
  year: string;
  isCurrent: boolean;
  totalCount: number;
  pendingCount: number;
  successCount: number;
  successTotal: number;
  months: MonthPaymentGroup[];
};