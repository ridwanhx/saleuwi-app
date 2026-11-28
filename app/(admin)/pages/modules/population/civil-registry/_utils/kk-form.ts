import type {
  KartuKeluarga,
  KkFormValues,
  KkPayload,
} from "../_types/civil-registry";

const toDateInput = (value?: string | null) =>
  value ? value.slice(0, 10) : "";

export const emptyKkForm = (): KkFormValues => ({
  rtId: "",
  noKk: "",
  alamatJalan: "",
  blok: "",
  nomorRumah: "",
  kodePos: "",
  tanggalDikeluarkan: "",
  tanggalTerdaftar: new Date().toISOString().slice(0, 10),
});

/** noKk sengaja kosong: dari list hanya tersedia versi ter-masking. */
export function toFormValues(kk: KartuKeluarga): KkFormValues {
  return {
    rtId: kk.rtId,
    noKk: "",
    alamatJalan: kk.alamatJalan,
    blok: kk.blok ?? "",
    nomorRumah: kk.nomorRumah,
    kodePos: kk.kodePos ?? "",
    tanggalDikeluarkan: toDateInput(kk.tanggalDikeluarkan),
    tanggalTerdaftar: toDateInput(kk.tanggalTerdaftar),
  };
}

export function toKkPayload(values: KkFormValues): KkPayload {
  const noKk = values.noKk.trim();
  return {
    rtId: values.rtId.trim(),
    ...(noKk ? { noKk } : {}),
    alamatJalan: values.alamatJalan.trim(),
    blok: values.blok.trim() || null,
    nomorRumah: values.nomorRumah.trim(),
    kodePos: values.kodePos.trim() || null,
    tanggalDikeluarkan: values.tanggalDikeluarkan || null,
    tanggalTerdaftar: values.tanggalTerdaftar,
  };
}

/** @returns pesan error, atau null bila valid. */
export function validateKkPayload(
  payload: KkPayload,
  requireNoKk: boolean,
): string | null {
  if (requireNoKk && !payload.noKk) return "No. KK wajib diisi.";
  if (payload.noKk && !/^\d{16}$/.test(payload.noKk))
    return "No. KK harus 16 digit angka.";
  if (!payload.rtId) return "RT wajib dipilih.";
  if (!payload.alamatJalan || !payload.nomorRumah)
    return "Alamat dan nomor rumah wajib diisi.";
  if (!payload.tanggalTerdaftar) return "Tanggal terdaftar wajib diisi.";
  return null;
}
