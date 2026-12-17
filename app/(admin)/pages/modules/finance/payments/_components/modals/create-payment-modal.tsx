"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useEffect } from "react";
import {
  CONTROL_CLASS,
  PAYABLE_METHODS,
  PROOF_ACCEPT,
} from "../../_constants/payment";
import { QRIS_CREATED_MESSAGE, useCreatePayment } from "../../_hooks/use-create-payment";
import type { PayableMethod } from "../../_types/payment";
import { todayLocal } from "../../_utils/payment-form";
import { formatRupiah } from "../../_utils/payment-formatters";
import { Field, FormSection } from "../shared/form-field";
import { FormError } from "../shared/form-error";
import { PayableBillList } from "./payable-bill-list";
import { QrisResult } from "./qris-result";

const FORM_ID = "create-payment-form";

type CreatePaymentModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
};

export function CreatePaymentModal({ open, onClose, onSuccess }: CreatePaymentModalProps) {
  const form = useCreatePayment({
    onManualSubmitted: (message) => {
      onSuccess(message);
      onClose();
    },
  });
  const { qris, submitting, method, manual } = form;
  const isQris = method === "QRIS_MIDTRANS";

  const { reset, loadBills } = form;
  useEffect(() => {
    if (open) {
      reset();
      loadBills();
    }
  }, [open, reset, loadBills]);

  const handleClose = () => {
    if (submitting) return;
    // Transaksi QRIS sudah tercatat di server, jadi daftar perlu dimuat ulang saat modal ditutup.
    if (qris) onSuccess(QRIS_CREATED_MESSAGE);
    form.setError(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={qris ? "Scan QRIS untuk Membayar" : "Bayar Iuran"}
      description={
        qris
          ? "Selesaikan pembayaran sebelum QRIS kedaluwarsa."
          : "Pilih tagihan yang ingin dibayar, lalu tentukan metode pembayaran."
      }
      footer={
        qris ? (
          <Button type="button" onClick={handleClose}>
            Selesai
          </Button>
        ) : (
          <>
            <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
              Batal
            </Button>
            <Button type="submit" form={FORM_ID} disabled={submitting || form.loadingBills}>
              {submitting ? "Memproses..." : isQris ? "Buat QRIS" : "Kirim Bukti"}
            </Button>
          </>
        )
      }
    >
      {qris ? (
        <QrisResult qris={qris} />
      ) : (
        <form id={FORM_ID} className="space-y-5 px-1 py-1" onSubmit={form.handleSubmit}>
          <FormError message={form.error} />

          <FormSection title="Tagihan">
            <div className="space-y-2 sm:col-span-2">
              <PayableBillList
                bills={form.bills}
                loading={form.loadingBills}
                selected={form.selected}
                kkId={form.kkId}
                disabled={submitting}
                onToggle={form.toggle}
              />
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total dibayar</span>
                <span className="font-semibold">{formatRupiah(form.total)}</span>
              </div>
            </div>
          </FormSection>

          <FormSection title="Metode Pembayaran">
            <Field id="create-payment-method" label="Metode" className="sm:col-span-2">
              <select
                id="create-payment-method"
                value={method}
                onChange={(e) => form.setMethod(e.target.value as PayableMethod)}
                disabled={submitting}
                className={CONTROL_CLASS}
              >
                {PAYABLE_METHODS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            {!isQris && (
              <>
                <Field id="create-payment-bank" label="Bank Pengirim">
                  <Input
                    id="create-payment-bank"
                    type="text"
                    maxLength={60}
                    placeholder="Contoh: BCA"
                    value={manual.bankPengirim}
                    onChange={(e) => form.setManualField("bankPengirim", e.target.value)}
                    disabled={submitting}
                  />
                </Field>

                <Field id="create-payment-sender" label="Nama Pengirim">
                  <Input
                    id="create-payment-sender"
                    type="text"
                    maxLength={100}
                    placeholder="Nama pemilik rekening"
                    value={manual.namaPengirim}
                    onChange={(e) => form.setManualField("namaPengirim", e.target.value)}
                    disabled={submitting}
                  />
                </Field>

                <Field id="create-payment-date" label="Tanggal Transfer">
                  <Input
                    id="create-payment-date"
                    type="date"
                    max={todayLocal()}
                    value={manual.tanggalTransfer}
                    onChange={(e) => form.setManualField("tanggalTransfer", e.target.value)}
                    disabled={submitting}
                  />
                </Field>

                <Field
                  id="create-payment-proof"
                  label="Bukti Transfer"
                  hint="JPG, PNG, WEBP, atau PDF. Maksimal 5 MB."
                >
                  <input
                    id="create-payment-proof"
                    type="file"
                    accept={PROOF_ACCEPT}
                    onChange={(e) => form.setFile(e.target.files?.[0] ?? null)}
                    disabled={submitting}
                    className="block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-2 file:text-sm file:font-medium"
                  />
                </Field>
              </>
            )}
          </FormSection>
        </form>
      )}
    </Modal>
  );
}
