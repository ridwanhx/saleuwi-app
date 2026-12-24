"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useState, type FormEvent } from "react";
import { cashBookApi } from "../../_services/cash-book-api";
import type { CashEntry } from "../../_types/cash-book";
import { formatRupiah } from "../../_utils/cash-book-utils";
import { FormError } from "../shared/form-error";

const FORM_ID = "reverse-transaction-form";

type Props = { entry: CashEntry; onClose: () => void; onSuccess: () => void };

export function ReverseTransactionModal({ entry, onClose, onSuccess }: Props) {
  const [alasan, setAlasan] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!alasan.trim()) return setError("Alasan wajib diisi.");

    setError(null);
    setSubmitting(true);
    const result = await cashBookApi.reverse(entry.id, alasan.trim());
    setSubmitting(false);
    if (result.ok) onSuccess();
    else setError(result.message || "Gagal membuat transaksi pembalik.");
  };

  const close = () => {
    if (!submitting) onClose();
  };

  return (
    <Modal
      open
      onClose={close}
      title="Koreksi Transaksi"
      description={`Transaksi pembalik ${formatRupiah(entry.nominal)} akan dicatat bertanggal hari ini untuk "${entry.deskripsi}".`}
      footer={
        <>
          <Button type="button" variant="outline" onClick={close} disabled={submitting}>Batal</Button>
          <Button type="submit" form={FORM_ID} disabled={submitting}>
            {submitting ? "Memproses..." : "Buat Pembalik"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className="space-y-3 px-1 py-1" onSubmit={handleSubmit}>
        <FormError message={error} />
        {entry.pembayaranId && (
          <p className="text-sm text-destructive">
            Transaksi ini berasal dari pembayaran iuran. Koreksi kas tidak mengubah status tagihan.
          </p>
        )}
        <label className="block space-y-1.5 text-sm font-medium">
          Alasan
          <Input value={alasan} onChange={(e) => setAlasan(e.target.value)} required maxLength={500} />
        </label>
      </form>
    </Modal>
  );
}
