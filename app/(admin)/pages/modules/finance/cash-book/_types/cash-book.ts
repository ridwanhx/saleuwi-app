export type Arah = "MASUK" | "KELUAR";
export type Category = { id: string; nama: string; arah: Arah; kode: string };
export type CashEntry = {
  id: string;
  tanggal: string;
  nominal: number;
  deskripsi: string;
  pihakTerkait: string | null;
  pembayaranId: string | null;
  koreksiDariId: string | null;
  sudahDikoreksi: boolean;
  kategori: Category;
};
export type CashBook = {
  saldoAwal: number;
  totalMasuk: number;
  totalKeluar: number;
  saldoAkhir: number;
  mutasi: CashEntry[];
};
export type TransactionPayload = {
  rtId: string;
  tanggal: string;
  kategoriId: string;
  nominal: number;
  deskripsi: string;
  pihakTerkait: string | null;
};
export type RtOption = { id: string; label: string };
export type FeedbackBanner = { type: "success" | "error"; text: string };