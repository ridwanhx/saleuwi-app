"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { useEffect, useState, type FormEvent } from "react";
import { cashBookApi } from "../../_services/cash-book-api";
import type { Arah, Category } from "../../_types/cash-book";
import { toDateInput } from "../../_utils/cash-book-utils";
import { FormError } from "../shared/form-error";
import { Textarea } from "@/components/ui";

const FORM_ID = "create-transaction-form";
const LABEL = "block space-y-1.5 text-sm font-medium";

type Props = { rtId: string; onClose: () => void; onSuccess: () => void };

export function CreateTransactionModal({ rtId, onClose, onSuccess }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [arah, setArah] = useState<Arah>("MASUK");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stale = false;

    cashBookApi
      .categories(rtId)
      .then((result) => {
        if (stale) return;
        // Kategori koreksi khusus dipakai oleh transaksi pembalik.
        if (result.ok) {
          setCategories((result.data ?? []).filter((c) => !c.kode.startsWith("KOREKSI_")));
        } else {
          setError(result.message || "Gagal memuat kategori.");
        }
      })
      .catch(() => {
        if (!stale) setError("Terjadi kesalahan jaringan saat memuat kategori.");
      });

    return () => {
      stale = true;
    };
  }, [rtId]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const nominal = Number(text("nominal"));

    if (!Number.isSafeInteger(nominal) || nominal <= 0) return setError("Nominal harus bilangan bulat lebih dari 0.");
    if (!text("deskripsi")) return setError("Uraian wajib diisi.");

    setError(null);
    setSubmitting(true);
    const result = await cashBookApi.create({
      rtId,
      tanggal: text("tanggal"),
      kategoriId: text("kategoriId"),
      nominal,
      deskripsi: text("deskripsi"),
      pihakTerkait: text("pihakTerkait") || null,
    });
    setSubmitting(false);
    if (result.ok) onSuccess();
    else setError(result.message || "Gagal mencatat transaksi.");
  };

  const close = () => {
    if (!submitting) onClose();
  };

  return (
    <Modal
      open
      onClose={close}
      title="Catat Transaksi Kas"
      description="Transaksi tidak bisa diubah atau dihapus; koreksi lewat transaksi pembalik."
      footer={
        <>
          <Button type="button" variant="outline" onClick={close} disabled={submitting}>Batal</Button>
          <Button type="submit" form={FORM_ID} disabled={submitting}>
            {submitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className="grid gap-3.5 px-1 py-1 sm:grid-cols-2" onSubmit={handleSubmit}>
        <div className="sm:col-span-2"><FormError message={error} /></div>
        <label className={LABEL}>
          Jenis
          <Select value={arah} onChange={(e) => setArah(e.target.value as Arah)}>
            <option value="MASUK">Pemasukan</option>
            <option value="KELUAR">Pengeluaran</option>
          </Select>
        </label>
        <label className={LABEL}>
          Kategori
          <Select key={`${rtId}-${arah}`} name="kategoriId" required defaultValue="">
            <option value="" disabled>Pilih kategori</option>
            {categories.filter((c) => c.arah === arah).map((c) => (
              <option key={c.id} value={c.id}>{c.nama}</option>
            ))}
          </Select>
        </label>
        <label className={LABEL}>
          Tanggal
          <Input type="date" name="tanggal" required defaultValue={toDateInput(new Date())} />
        </label>
        <label className={LABEL}>
          Nominal (Rp)
          <Input type="number" name="nominal" required min={1} step={1} inputMode="numeric" />
        </label>
        <label className={`${LABEL} sm:col-span-2`}>
          Pihak terkait (opsional)
          <Input name="pihakTerkait" maxLength={150} />
        </label>
        <label className={`${LABEL} sm:col-span-2`}>
          Uraian
          <Textarea name="deskripsi" required maxLength={1000} />
        </label>
      </form>
    </Modal>
  );
}