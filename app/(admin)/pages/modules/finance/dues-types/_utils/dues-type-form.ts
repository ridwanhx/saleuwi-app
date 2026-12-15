import type {
  DuesType,
  DuesTypeFormValues,
  DuesTypePayload,
  DuesTypeUpdatePayload,
  FormMode,
  TariffFormValues,
  TariffPayload,
} from "../_types/dues-type";
import { toDuesTypeStatus } from "./dues-type-formatters";

export const EMPTY_TARIFF_FORM: TariffFormValues = {
  namaKategori: "",
  nominal: "",
  berlakuMulai: "",
  berlakuSampai: "",
};

export const EMPTY_DUES_TYPE_FORM: DuesTypeFormValues = {
  rtId: "",
  kode: "",
  nama: "",
  status: "AKTIF",
  tarif: EMPTY_TARIFF_FORM,
};

const DUES_CODE_REGEX = /^[A-Z0-9_-]{2,20}$/;

const normalizeCode = (kode: string) => kode.trim().toUpperCase();

export function toFormValues(duesType: DuesType): DuesTypeFormValues {
  return {
    ...EMPTY_DUES_TYPE_FORM,
    rtId: duesType.rtId,
    kode: duesType.kode,
    nama: duesType.nama,
    status: toDuesTypeStatus(duesType.isAktif),
  };
}

export const isTariffFilled = (tarif: TariffFormValues) =>
  Object.values(tarif).some((value) => value.trim());

/** @returns pesan error, atau null bila valid. */
export function validateTariff(tarif: TariffFormValues): string | null {
  const nama = tarif.namaKategori.trim();
  if (!nama || nama.length > 60) {
    return "Nama kategori tarif wajib diisi (maksimal 60 karakter).";
  }
  if (!/^\d+$/.test(tarif.nominal.trim())) {
    return "Nominal tarif harus berupa bilangan bulat >= 0.";
  }
  if (!tarif.berlakuMulai) return "Tanggal mulai berlaku wajib diisi.";
  if (tarif.berlakuSampai && tarif.berlakuSampai < tarif.berlakuMulai) {
    return "Tanggal berakhir harus sama dengan atau setelah tanggal mulai.";
  }
  return null;
}

/** @returns pesan error, atau null bila valid. Tarif awal hanya divalidasi bila diisi. */
export function validateDuesTypeForm(
  values: DuesTypeFormValues,
  mode: FormMode,
): string | null {
  if (!DUES_CODE_REGEX.test(normalizeCode(values.kode))) {
    return "Kode iuran 2–20 karakter: huruf, angka, '-' atau '_'.";
  }
  const nama = values.nama.trim();
  if (!nama || nama.length > 100) {
    return "Nama iuran wajib diisi (maksimal 100 karakter).";
  }
  if (mode === "edit") return null;
  if (!values.rtId) return "RT wajib dipilih.";
  return isTariffFilled(values.tarif) ? validateTariff(values.tarif) : null;
}

export function toTariffPayload(tarif: TariffFormValues): TariffPayload {
  return {
    namaKategori: tarif.namaKategori.trim(),
    nominal: Number(tarif.nominal.trim()),
    berlakuMulai: tarif.berlakuMulai,
    ...(tarif.berlakuSampai ? { berlakuSampai: tarif.berlakuSampai } : {}),
  };
}

export function toUpdatePayload(values: DuesTypeFormValues): DuesTypeUpdatePayload {
  return {
    kode: normalizeCode(values.kode),
    nama: values.nama.trim(),
    isAktif: values.status === "AKTIF",
  };
}

export function toCreatePayload(values: DuesTypeFormValues): DuesTypePayload {
  return {
    ...toUpdatePayload(values),
    rtId: values.rtId,
    ...(isTariffFilled(values.tarif) ? { tarifAwal: toTariffPayload(values.tarif) } : {}),
  };
}
