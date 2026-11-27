export const REGION_TABS = [
  { id: "rw", label: "RW" },
  { id: "rt", label: "RT" },
] as const;

/** [key, label] field RW; dipakai form, tabel, dan pencarian. */
export const RW_FIELDS = [
  ["kode", "Kode RW"],
  ["nama", "Nama RW"],
  ["kelurahan", "Kelurahan/Desa"],
  ["kecamatan", "Kecamatan"],
  ["kotaKabupaten", "Kota/Kabupaten"],
  ["provinsi", "Provinsi"],
] as const;

export const REGION_PAGE_SIZE = 10;
