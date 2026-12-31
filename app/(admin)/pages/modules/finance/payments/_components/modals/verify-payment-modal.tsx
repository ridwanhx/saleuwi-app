"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useState } from "react";
import { CONTROL_CLASS } from "../../_constants/payment";
import { paymentApi } from "../../_services/payment-api";
import type { Payment, VerifyDecision } from "../../_types/payment";
import {
  formatDate,
  formatPeriode,
  formatRupiah,
  getKkTitle,
  getProofHref,
} from "../../_utils/payment-formatters";
import { Field } from "../shared/form-field";
import { FormError } from "../shared/form-error";
import { ProofPreview } from "../shared/proof-preview";

const REJECT_REASON_MESSAGE = "Alasan penolakan wajib diisi.";

type VerifyPaymentModalProps = {
  open: boolean;
  payment: Payment | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
};

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

// dummy commit

export function VerifyPaymentModal({
  open,
  payment,
  onClose,
  onSuccess 
}: VerifyPaymentModalProps) {

  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (submitting) return;
    setNote("");
    setError(null);
    onClose();
  };

  const handleDecide = async (keputusan: VerifyDecision) => {
    if (!payment) return;

    const catatan = note.trim();
    if (keputusan === "REJECT" && !catatan) {
      setError(REJECT_REASON_MESSAGE);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const result = await paymentApi.verify(payment.id, {
        keputusan,
        catatanVerifikasi: catatan || undefined,
      });
      if (!result.ok) {
        setError(result.message || "Gagal memverifikasi pembayaran.");
        return;
      }
      setNote("");
      onClose();
      onSuccess(result.message || "Pembayaran berhasil diverifikasi.");
    } catch (err) {
      console.error("Gagal memverifikasi pembayaran:", err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const manual = payment?.manual;
  const proofHref = manual ? getProofHref(manual.berkasId) : null;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Verifikasi Bukti Pembayaran"
      description="Setujui untuk melunasi tagihan dan mencatatnya di buku kas, atau tolak dengan alasan."
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => handleDecide("REJECT")}
            disabled={submitting || !payment}
          >
            Tolak
          </Button>
          <Button type="button" onClick={() => handleDecide("APPROVE")} disabled={submitting || !payment}>
            {submitting ? "Memproses..." : "Setujui"}
          </Button>
        </>
      }
    >
      {payment && (
        <div className="space-y-4">
          <FormError message={error} />

          <div className="space-y-1.5 rounded-md border bg-muted/40 p-3 text-sm">
            <SummaryRow label="Keluarga" value={getKkTitle(payment.kartuKeluarga)} />
            <SummaryRow label="Total" value={formatRupiah(payment.totalBayar)} />
            {manual && (
              <>
                <SummaryRow label="Bank pengirim" value={manual.bankPengirim || "-"} />
                <SummaryRow label="Nama pengirim" value={manual.namaPengirim || "-"} />
                <SummaryRow label="Tanggal transfer" value={formatDate(manual.tanggalTransfer, "date")} />
              </>
            )}
            <div className="space-y-0.5 border-t pt-1.5">
              {payment.items.map((item) => (
                <SummaryRow
                  key={item.tagihanId}
                  label={`${item.jenisIuran.nama} · ${formatPeriode(item.periode)}`}
                  value={formatRupiah(item.nominalDialokasikan)}
                />
              ))}
            </div>
          </div>

          {manual && proofHref && (
            <div className="space-y-1.5">
              <p className="text-sm font-medium">Bukti Transfer</p>
              <ProofPreview
                src={proofHref}
                href={proofHref}
                fileName={manual.berkas.namaAsli}
                mimeType={manual.berkas.mimeType}
                maxHeightClass="max-h-64"
              />
            </div>
          )}

          <Field
            id="verify-payment-note"
            label="Catatan"
            hint="Wajib diisi bila pembayaran ditolak."
          >
            <textarea
              id="verify-payment-note"
              rows={3}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={submitting}
              className={`${CONTROL_CLASS} h-auto resize-none`}
            />
          </Field>
        </div>
      )}
    </Modal>
  );
}