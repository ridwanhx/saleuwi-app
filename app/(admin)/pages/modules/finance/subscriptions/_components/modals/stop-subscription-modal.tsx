"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";
import { STOP_REASONS, STOP_REASON_LABEL } from "../../_constants/subscriptions";
import { useFormSubmit } from "../../_hooks/use-form-submit";
import { subscriptionApi } from "../../_services/subscriptions-api";
import type { StopReason, Subscription } from "../../_types/subscriptions";
import { formatRupiah, getKkTitle, todayInput } from "../../_utils/subscriptions-formatters";
import { Field, SELECT_CLASS } from "../shared/form-field";
import { FormError } from "../shared/form-error";

type StopSubscriptionModalProps = {
  open: boolean;
  target: Subscription | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
};

export function StopSubscriptionModal({ open, target, onClose, onSuccess }: StopSubscriptionModalProps) {
  const { submitting, error, setError, run } = useFormSubmit();
  const [alasan, setAlasan] = useState<StopReason>("MANUAL");
  const [tanggalBerhenti, setTanggalBerhenti] = useState(todayInput);

  useEffect(() => {
    if (open) {
      setAlasan("MANUAL");
      setTanggalBerhenti(todayInput());
    }
  }, [open]);

  const handleClose = () => {
    if (submitting) return;
    setError(null);
    onClose();
  };

  const handleConfirm = async () => {
    if (!target) return;

    const result = await run(
      () => subscriptionApi.stop(target.id, { alasan, tanggalBerhenti }),
      "Gagal menghentikan langganan iuran.",
    );
    if (!result) return;

    onSuccess(result.message || "Langganan iuran berhasil dihentikan.");
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Konfirmasi Hentikan Langganan"
      description="Tagihan periode berikutnya tidak akan digenerate. Tagihan yang sudah ada tidak berubah."
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={submitting || !target}
          >
            {submitting ? "Menghentikan..." : "Ya, Hentikan"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <FormError message={error} />

        <div className="flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <p className="font-medium text-destructive">
            Apakah Anda yakin ingin menghentikan langganan ini?
          </p>
        </div>

        {target && (
          <div className="space-y-1 rounded-md border bg-muted/40 p-3 text-sm">
            <div>
              <span className="text-muted-foreground">KK: </span>
              <span className="font-medium">{getKkTitle(target.kartuKeluarga)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Iuran: </span>
              <span className="font-medium">
                {target.jenisIuran.nama} — {formatRupiah(target.tarifIuran.nominal)}
              </span>
            </div>
          </div>
        )}

        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field id="stop-alasan" label="Alasan">
            <select
              id="stop-alasan"
              value={alasan}
              onChange={(e) => setAlasan(e.target.value as StopReason)}
              disabled={submitting}
              className={SELECT_CLASS}
            >
              {STOP_REASONS.map((reason) => (
                <option key={reason} value={reason}>
                  {STOP_REASON_LABEL[reason]}
                </option>
              ))}
            </select>
          </Field>

          <Field id="stop-tanggal" label="Tanggal Berhenti">
            <Input
              id="stop-tanggal"
              type="date"
              value={tanggalBerhenti}
              onChange={(e) => setTanggalBerhenti(e.target.value)}
              disabled={submitting}
            />
          </Field>
        </div>
      </div>
    </Modal>
  );
}
