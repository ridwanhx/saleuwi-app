import type {
  FormMode,
  ResidentCreatePayload,
  ResidentEditData,
  ResidentFormValues,
  ResidentUpdatePayload,
} from "../_types/resident";
import { todayInput } from "./resident-formatters";

export const emptyResidentForm = (): ResidentFormValues => ({
  kkId: "",
  nik: "",
  namaLengkap: "",
  jenisKelamin: "LAKI_LAKI",
  tempatLahir: "",
  tanggalLahir: "",
  agamaId: "",
  pendidikanId: "",
  pekerjaanId: "",
  golonganDarah: "",
  statusPerkawinan: "BELUM_KAWIN",
  tanggalPerkawinan: "",
  hubunganKeluarga: "KEPALA_KELUARGA",
  kewarganegaraan: "WNI",
  noPaspor: "",
  noKitap: "",
  namaAyah: "",
  namaIbu: "",
  noHp: "",
  status: "TETAP",
  statusSejak: todayInput(),
});

const orNull = (value: string) => value.trim() || null;
const idOrNull = (value: string) => (value ? Number(value) : null);
const dateInput = (value?: string | null) => value?.slice(0, 10) ?? "";

export const REQUIRED_MESSAGE = "Nama lengkap, tempat lahir, tanggal lahir, dan agama wajib diisi.";

/** @returns pesan error, atau null bila valid. Aturan lain divalidasi server. */
export function validateResidentForm(values: ResidentFormValues, mode: FormMode): string | null {
  if (mode === "create" && !values.kkId) return "Pilih Kartu Keluarga terlebih dahulu.";

  const nik = values.nik.trim();
  if ((mode === "create" || nik) && !/^\d{16}$/.test(nik)) return "NIK harus 16 digit angka.";

  if (
    !values.namaLengkap.trim() ||
    !values.tempatLahir.trim() ||
    !values.tanggalLahir ||
    !values.agamaId
  ) {
    return REQUIRED_MESSAGE;
  }
  if (mode === "create" && !values.statusSejak) return "Tanggal status berlaku sejak wajib diisi.";
  return null;
}

/** Saat edit, NIK hanya dikirim bila diisi (NIK lama tidak pernah dikirim ke browser). */
export function toUpdatePayload(values: ResidentFormValues): ResidentUpdatePayload {
  const nik = values.nik.trim();
  return {
    ...(nik ? { nik } : {}),
    namaLengkap: values.namaLengkap.trim(),
    jenisKelamin: values.jenisKelamin,
    tempatLahir: values.tempatLahir.trim(),
    tanggalLahir: values.tanggalLahir,
    agamaId: Number(values.agamaId),
    pendidikanId: idOrNull(values.pendidikanId),
    pekerjaanId: idOrNull(values.pekerjaanId),
    golonganDarah: values.golonganDarah || null,
    statusPerkawinan: values.statusPerkawinan,
    tanggalPerkawinan: values.tanggalPerkawinan || null,
    hubunganKeluarga: values.hubunganKeluarga,
    kewarganegaraan: values.kewarganegaraan,
    noPaspor: orNull(values.noPaspor),
    noKitap: orNull(values.noKitap),
    namaAyah: orNull(values.namaAyah),
    namaIbu: orNull(values.namaIbu),
    noHp: orNull(values.noHp),
  };
}

export function toCreatePayload(values: ResidentFormValues): ResidentCreatePayload {
  return {
    ...toUpdatePayload(values),
    nik: values.nik.trim(),
    kkId: values.kkId,
    status: values.status,
    statusSejak: values.statusSejak,
  };
}

export function toFormValues(data: ResidentEditData): ResidentFormValues {
  return {
    ...emptyResidentForm(),
    nik: "",
    namaLengkap: data.namaLengkap,
    jenisKelamin: data.jenisKelamin,
    tempatLahir: data.tempatLahir,
    tanggalLahir: dateInput(data.tanggalLahir),
    agamaId: String(data.agama.id),
    pendidikanId: data.pendidikan ? String(data.pendidikan.id) : "",
    pekerjaanId: data.pekerjaan ? String(data.pekerjaan.id) : "",
    golonganDarah: data.golonganDarah ?? "",
    statusPerkawinan: data.statusPerkawinan,
    tanggalPerkawinan: dateInput(data.tanggalPerkawinan),
    hubunganKeluarga: data.hubunganKeluarga,
    kewarganegaraan: data.kewarganegaraan,
    noPaspor: data.noPaspor ?? "",
    noKitap: data.noKitap ?? "",
    namaAyah: data.namaAyah ?? "",
    namaIbu: data.namaIbu ?? "",
    noHp: data.noHp ?? "",
  };
}
