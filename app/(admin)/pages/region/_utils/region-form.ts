import { RW_FIELDS } from "../_constants/region";
import type { Rt, RtFormValues, RtPayload, Rw, RwFormValues, RwPayload } from "../_types/region";

export const EMPTY_RW_FORM = Object.fromEntries(
  RW_FIELDS.map(([key]) => [key, ""]),
) as RwFormValues;

export const EMPTY_RT_FORM: RtFormValues = { rwId: "", nomor: "", nama: "" };

export const toRwFormValues = (rw: Rw): RwFormValues => {
  const out = { ...EMPTY_RW_FORM };
  for (const [key] of RW_FIELDS) out[key] = rw[key];
  return out;
};

export const toRtFormValues = (rt: Rt): RtFormValues => ({
  rwId: rt.rwId,
  nomor: String(rt.nomor),
  nama: rt.nama ?? "",
});

/** Validasi detail ada di server (/api/regions); client hanya merapikan input. */
export function toRwPayload(values: RwFormValues): RwPayload {
  const out = {} as RwPayload;
  for (const [key] of RW_FIELDS) out[key] = values[key].trim();
  out.kode = out.kode.toUpperCase();
  return out;
}

export const toRtPayload = (values: RtFormValues): RtPayload => ({
  rwId: values.rwId,
  nomor: values.nomor.trim() === "" ? NaN : Number(values.nomor),
  nama: values.nama.trim() || null,
});

export const formatRt = (nomor: number) => `RT ${String(nomor).padStart(2, "0")}`;
