"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useState, type FormEvent } from "react";
import { useFormSubmit } from "../../_hooks/use-form-submit";
import { useKkOptions } from "../../_hooks/use-kk-options";
import { subscriptionApi } from "../../_services/subscriptions-api";
import type { DuesTypeOption, KkOption } from "../../_types/subscriptions";
import {
  formatDate,
  formatDuesTypeLabel,
  formatRupiah,
  getActiveTariffs,
  todayInput,
} from "../../_utils/subscriptions-formatters";
import { Field, FormSection, SELECT_CLASS } from "../shared/form-field";
import { FormError } from "../shared/form-error";

type SubscribeModalProps = {
  open: boolean;
  /** Hanya jenis iuran aktif. */
  duesTypes: DuesTypeOption[];
  onClose: () => void;
  onSuccess: (message: string) => void;
};

const FORM_ID = "subscribe-form";

const emptyValues = () => ({
  kkId: "",
  jenisIuranId: "",
  tarifIuranId: "",
  tanggalMulai: todayInput(),
});

const formatKkLabel = (kk: KkOption) => {
  const head = kk.kepalaKeluarga?.namaLengkap?.trim();
  const rt = kk.rt?.nomor ? `RT ${kk.rt.nomor}` : "";
  return [kk.noKk, head, rt].filter(Boolean).join(" — ");
};

export function SubscribeModal({ open, duesTypes, onClose, onSuccess }: SubscribeModalProps) {
  const { submitting, error, setError, run } = useFormSubmit();
  const [values, setValues] = useState(emptyValues);
  const [prevOpen, setPrevOpen] = useState(open);

  // Reset form saat modal baru dibuka, tanpa useEffect
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setValues(emptyValues());
      setError(null);
    }
  }

  const selectedDuesType = duesTypes.find((d) => d.id === values.jenisIuranId);
  const tariffs = getActiveTariffs(selectedDuesType?.tarifIuran ?? []);

  // Jika jenis iuran terikat pada satu RT, kirim rtId untuk memfilter opsi KK.
  // Hapus `rtId` jika tipe DuesTypeOption di proyekmu memakai nama properti lain atau global.
  const selectedRtId = (selectedDuesType as { rtId?: string } | undefined)?.rtId;
  const {
    options: kkOptions,
    loading: loadingKk,
    error: kkError,
  } = useKkOptions({ enabled: open, rtId: selectedRtId });

  const handleClose = () => {
    if (submitting) return;
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const kkId = values.kkId.trim();
    if (!kkId || !values.jenisIuranId || !values.tarifIuranId || !values.tanggalMulai) {
      return setError("Kartu Keluarga, jenis iuran, tarif, dan tanggal mulai wajib diisi.");
    }

    const result = await run(
      () => subscriptionApi.create({ ...values, kkId }),
      "Gagal mengaktifkan langganan iuran.",
    );
    if (!result) return;

    onSuccess(result.message || "Langganan iuran berhasil diaktifkan.");
    onClose();
  };

  const kkHint = kkError
    ? kkError
    : !loadingKk && kkOptions.length === 0
      ? "Tidak ada Kartu Keluarga aktif yang tersedia untuk scope ini."
      : "Pilih Kartu Keluarga yang akan berlangganan.";

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Tambah Langganan Iuran"
      description="Aktifkan iuran bulanan untuk satu Kartu Keluarga."
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" form={FORM_ID} disabled={submitting}>
            {submitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className="space-y-5 px-1 py-1" onSubmit={handleSubmit}>
        <FormError message={error} />

        <FormSection title="Iuran & Tarif">
          <Field id="subscribe-jenis" label="Jenis Iuran" className="sm:col-span-2">
            <select
              id="subscribe-jenis"
              value={values.jenisIuranId}
              onChange={(e) =>
                setValues({
                  ...values,
                  jenisIuranId: e.target.value,
                  tarifIuranId: "",
                  kkId: "", // reset KK agar selalu sinkron dengan filter RT jenis iuran
                })
              }
              disabled={submitting}
              className={SELECT_CLASS}
            >
              <option value="">Pilih jenis iuran</option>
              {duesTypes.map((d) => (
                <option key={d.id} value={d.id}>
                  {formatDuesTypeLabel(d)}
                </option>
              ))}
            </select>
          </Field>

          <Field
            id="subscribe-tarif"
            label="Kategori Tarif"
            hint={
              values.jenisIuranId && tariffs.length === 0
                ? "Jenis iuran ini belum punya tarif aktif."
                : undefined
            }
            className="sm:col-span-2"
          >
            <select
              id="subscribe-tarif"
              value={values.tarifIuranId}
              onChange={(e) => setValues({ ...values, tarifIuranId: e.target.value })}
              disabled={submitting || !values.jenisIuranId}
              className={SELECT_CLASS}
            >
              <option value="">Pilih tarif</option>
              {tariffs.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.namaKategori} — {formatRupiah(t.nominal)} (sejak {formatDate(t.berlakuMulai)})
                </option>
              ))}
            </select>
          </Field>

          <Field
            id="subscribe-mulai"
            label="Tanggal Mulai"
            hint="Tagihan dibuat untuk periode yang awal bulannya sama dengan atau setelah tanggal ini. Pilih tanggal 1 agar ikut tagihan bulan tersebut."
            className="sm:col-span-2"
          >
            <Input
              id="subscribe-mulai"
              type="date"
              value={values.tanggalMulai}
              onChange={(e) => setValues({ ...values, tanggalMulai: e.target.value })}
              disabled={submitting}
            />
          </Field>
        </FormSection>

        <FormSection title="Kartu Keluarga">
          <Field id="subscribe-kk" label="Kartu Keluarga" hint={kkHint} className="sm:col-span-2">
            <select
              id="subscribe-kk"
              value={values.kkId}
              onChange={(e) => setValues({ ...values, kkId: e.target.value })}
              disabled={submitting || loadingKk}
              className={SELECT_CLASS}
            >
              <option value="">{loadingKk ? "Memuat data KK..." : "Pilih Kartu Keluarga"}</option>
              {kkOptions.map((kk) => (
                <option key={kk.id} value={kk.id}>
                  {formatKkLabel(kk)}
                </option>
              ))}
            </select>
          </Field>
        </FormSection>
      </form>
    </Modal>
  );
}