"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { paymentApi } from "../_services/payment-api";
import type {
  ManualFormValues,
  PayableBill,
  PayableMethod,
  QrisResult,
} from "../_types/payment";
import {
  emptyManualForm,
  NO_BILL_MESSAGE,
  toManualPayload,
  validateManualForm,
} from "../_utils/payment-form";

export const QRIS_CREATED_MESSAGE =
  "Transaksi QRIS dibuat. Status tagihan diperbarui otomatis setelah pembayaran diterima.";

/** State + submit flow modal "Bayar Iuran" (pilih tagihan, QRIS atau transfer manual). */
export function useCreatePayment({ onManualSubmitted }: { onManualSubmitted: (message: string) => void }) {
  const [bills, setBills] = useState<PayableBill[]>([]);
  const [loadingBills, setLoadingBills] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [method, setMethod] = useState<PayableMethod>("QRIS_MIDTRANS");
  const [manual, setManual] = useState<ManualFormValues>(emptyManualForm);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qris, setQris] = useState<QrisResult | null>(null);

  const selectedBills = useMemo(() => bills.filter((b) => selected.has(b.id)), [bills, selected]);
  /** Satu pembayaran = satu KK; KK ditentukan oleh tagihan pertama yang dipilih. */
  const kkId = selectedBills[0]?.kkId ?? null;
  const total = selectedBills.reduce((sum, b) => sum + b.nominal, 0);

  const reset = useCallback(() => {
    setSelected(new Set());
    setMethod("QRIS_MIDTRANS");
    setManual(emptyManualForm());
    setFile(null);
    setError(null);
    setQris(null);
  }, []);

  const loadBills = useCallback(async () => {
    setLoadingBills(true);
    try {
      const result = await paymentApi.payableBills();
      if (result.ok && Array.isArray(result.data)) setBills(result.data);
      else setError(result.message || "Gagal memuat tagihan.");
    } catch (err) {
      console.error("Gagal memuat tagihan:", err);
      setError("Terjadi kesalahan jaringan saat memuat tagihan.");
    } finally {
      setLoadingBills(false);
    }
  }, []);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const setManualField = <K extends keyof ManualFormValues>(key: K, value: ManualFormValues[K]) =>
    setManual((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!kkId) {
      setError(NO_BILL_MESSAGE);
      return;
    }
    const tagihanIds = [...selected];

    setSubmitting(true);
    try {
      if (method === "QRIS_MIDTRANS") {
        const result = await paymentApi.createQris({ kkId, tagihanIds });
        if (!result.ok || !result.data) {
          setError(result.message || "Gagal membuat transaksi QRIS.");
          return;
        }
        setQris(result.data);
        return;
      }

      const formError = validateManualForm(manual, file);
      if (formError || !file) {
        setError(formError);
        return;
      }

      const upload = await paymentApi.uploadProof(file);
      if (!upload.ok || !upload.data) {
        setError(upload.message || "Gagal mengunggah bukti pembayaran.");
        return;
      }

      const result = await paymentApi.submitManual(
        toManualPayload({ kkId, tagihanIds, berkasId: upload.data.id, manual }),
      );
      if (!result.ok) {
        setError(result.message || "Gagal mengirim bukti pembayaran.");
        return;
      }
      onManualSubmitted(result.message || "Bukti pembayaran berhasil dikirim.");
    } catch (err) {
      console.error("Gagal memproses pembayaran:", err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    bills,
    loadingBills,
    selected,
    kkId,
    total,
    method,
    manual,
    file,
    submitting,
    error,
    qris,
    setMethod,
    setFile,
    setManualField,
    setError,
    toggle,
    reset,
    loadBills,
    handleSubmit,
  };
}

export type CreatePaymentState = ReturnType<typeof useCreatePayment>;
