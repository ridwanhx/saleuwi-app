import { PROOF_ACCEPT, PROOF_MAX_BYTES } from "../_constants/payment";
import type { ManualFormValues, ManualPaymentPayload } from "../_types/payment";

export const NO_BILL_MESSAGE = "Pilih minimal satu tagihan.";
export const PROOF_REQUIRED_MESSAGE = "Bukti transfer wajib diunggah.";

/** Tanggal lokal (bukan UTC) dalam format yyyy-mm-dd untuk <input type="date">. */
export const todayLocal = () => new Date().toLocaleDateString("sv-SE");

export const emptyManualForm = (): ManualFormValues => ({
  bankPengirim: "",
  namaPengirim: "",
  tanggalTransfer: todayLocal(),
});

/** @returns pesan error, atau null bila form transfer manual valid. */
export function validateManualForm(values: ManualFormValues, file: File | null): string | null {
  if (!values.tanggalTransfer) return "Tanggal transfer wajib diisi.";
  if (values.tanggalTransfer > todayLocal()) return "Tanggal transfer tidak boleh di masa depan.";
  if (!file) return PROOF_REQUIRED_MESSAGE;
  if (!PROOF_ACCEPT.split(",").includes(file.type)) return "Format bukti harus JPG, PNG, WEBP, atau PDF.";
  if (file.size > PROOF_MAX_BYTES) return "Ukuran bukti maksimal 5 MB.";
  return null;
}

export function toManualPayload(input: {
  kkId: string;
  tagihanIds: string[];
  berkasId: string;
  manual: ManualFormValues;
}): ManualPaymentPayload {
  const { manual, ...rest } = input;
  return {
    ...rest,
    tanggalTransfer: manual.tanggalTransfer,
    bankPengirim: manual.bankPengirim.trim() || null,
    namaPengirim: manual.namaPengirim.trim() || null,
  };
}
