import type {
  Recipient,
  RecipientFormValues,
  RecipientPayload,
} from "../_types/social-assistance";
import { toDateInput, toRecipientStatus } from "./social-assistance-formatters";

export const EMPTY_RECIPIENT_FORM: RecipientFormValues = {
  programBansosId: "",
  kkId: "",
  periodeMulai: "",
  periodeSelesai: "",
  status: "USULAN",
  noReferensi: "",
  berkasId: "",
  berkasName: "",
  catatan: "",
};

export function toRecipientFormValues(recipient: Recipient): RecipientFormValues {
  return {
    programBansosId: recipient.programBansosId,
    kkId: recipient.kkId,
    periodeMulai: toDateInput(recipient.periodeMulai),
    periodeSelesai: toDateInput(recipient.periodeSelesai),
    status: toRecipientStatus(recipient.status),
    noReferensi: recipient.noReferensi ?? "",
    berkasId: recipient.berkasId ?? "",
    berkasName: recipient.attachment?.namaAsli ?? "",
    catatan: recipient.catatan ?? "",
  };
}

export function toRecipientPayload(values: RecipientFormValues): RecipientPayload {
  return {
    programBansosId: values.programBansosId,
    kkId: values.kkId.trim(),
    periodeMulai: values.periodeMulai,
    periodeSelesai: values.periodeSelesai || null,
    status: values.status,
    noReferensi: values.noReferensi.trim() || null,
    berkasId: values.berkasId.trim() || null,
    catatan: values.catatan.trim() || null,
  };
}

export function validateRecipientForm(values: RecipientFormValues): string | null {
  if (!values.programBansosId) return "Program bansos wajib dipilih.";
  if (!values.kkId.trim()) return "Kartu Keluarga wajib dipilih.";
  if (!values.periodeMulai) return "Tanggal mulai periode wajib diisi.";
  if (values.periodeSelesai && values.periodeSelesai < values.periodeMulai) {
    return "Tanggal selesai tidak boleh lebih awal dari tanggal mulai.";
  }
  return null;
}