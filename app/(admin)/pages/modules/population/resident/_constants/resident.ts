export const STATUS_OPTIONS = [
  { id: "TETAP", label: "Tetap" },
  { id: "KONTRAK", label: "Kontrak / Kost" },
  { id: "PINDAH", label: "Pindah" },
  { id: "MENINGGAL", label: "Meninggal" },
] as const;

export const STATUS_FILTER_OPTIONS = [
  { id: "ALL", label: "Semua status" },
  ...STATUS_OPTIONS,
] as const;

/** Warga baru hanya boleh berstatus aktif. */
export const ACTIVE_STATUSES = ["TETAP", "KONTRAK"] as const;

export const JENIS_KELAMIN_OPTIONS = [
  { id: "LAKI_LAKI", label: "Laki-laki" },
  { id: "PEREMPUAN", label: "Perempuan" },
] as const;

export const GOLONGAN_DARAH_OPTIONS = [
  { id: "A", label: "A" },
  { id: "B", label: "B" },
  { id: "AB", label: "AB" },
  { id: "O", label: "O" },
  { id: "TIDAK_TAHU", label: "Tidak tahu" },
] as const;

export const STATUS_PERKAWINAN_OPTIONS = [
  { id: "BELUM_KAWIN", label: "Belum kawin" },
  { id: "KAWIN_TERCATAT", label: "Kawin tercatat" },
  { id: "KAWIN_BELUM_TERCATAT", label: "Kawin belum tercatat" },
  { id: "CERAI_HIDUP", label: "Cerai hidup" },
  { id: "CERAI_MATI", label: "Cerai mati" },
] as const;

export const HUBUNGAN_KELUARGA_OPTIONS = [
  { id: "KEPALA_KELUARGA", label: "Kepala keluarga" },
  { id: "SUAMI", label: "Suami" },
  { id: "ISTRI", label: "Istri" },
  { id: "ANAK", label: "Anak" },
  { id: "MENANTU", label: "Menantu" },
  { id: "CUCU", label: "Cucu" },
  { id: "ORANG_TUA", label: "Orang tua" },
  { id: "MERTUA", label: "Mertua" },
  { id: "FAMILI_LAIN", label: "Famili lain" },
  { id: "PEMBANTU", label: "Pembantu" },
  { id: "LAINNYA", label: "Lainnya" },
] as const;

export const KEWARGANEGARAAN_OPTIONS = [
  { id: "WNI", label: "WNI" },
  { id: "WNA", label: "WNA" },
] as const;

export const RESIDENT_PAGE_SIZE = 10;

export const RESIDENT_ROUTES = {
  list: "/pages/modules/population/resident",
  detail: (id: string) => `/pages/modules/population/resident/detail/${id}`,
} as const;
