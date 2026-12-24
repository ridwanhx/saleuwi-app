"use client";

import { Textarea } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ProofPreview } from "../../../payments/_components/shared/proof-preview";
import { PROOF_ACCEPT, PROOF_MAX_BYTES } from "../../../payments/_constants/payment";
import { cashBookApi } from "../../_services/cash-book-api";
import type { Arah, Category } from "../../_types/cash-book";
import { toDateInput } from "../../_utils/cash-book-utils";
import { CategoryCombobox } from "../shared/category-combobox";
import { FormError } from "../shared/form-error";

const FORM_ID = "create-transaction-form";
const LABEL = "block space-y-1.5 text-sm font-medium";
const MAX_MB = Math.round(PROOF_MAX_BYTES / (1024 * 1024));

type Props = { rtId: string; onClose: () => void; onSuccess: () => void };

export function CreateTransactionModal({ rtId, onClose, onSuccess }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [arah, setArah] = useState<Arah>("MASUK");
  const [kategoriId, setKategoriId] = useState("");
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const clearPreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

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

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  const handleFileChange = (file: File | null) => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    if (!file) {
      setPreview(null);
      return;
    }
    if (file.size > PROOF_MAX_BYTES) {
      if (fileInputRef.current) fileInputRef.current.value = "";
      setPreview(null);
      setError(`Ukuran nota maksimal ${MAX_MB} MB.`);
      return;
    }
    setError(null);
    const url = URL.createObjectURL(file);
    previewUrlRef.current = url;
    setPreview({ file, url });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const nominal = Number(text("nominal"));

    if (!text("kategoriId")) return setError("Kategori wajib dipilih.");
    if (!Number.isSafeInteger(nominal) || nominal <= 0) {
      return setError("Nominal harus bilangan bulat lebih dari 0.");
    }
    if (!text("deskripsi")) return setError("Uraian wajib diisi.");

    setError(null);
    setSubmitting(true);

    let berkasId: string | null = null;
    if (preview?.file) {
      const upload = await cashBookApi.uploadProof(preview.file);
      if (!upload.ok || !upload.data?.id) {
        setSubmitting(false);
        return setError(upload.message || "Gagal mengunggah nota/bukti.");
      }
      berkasId = upload.data.id;
    }

    const result = await cashBookApi.create({
      rtId,
      tanggal: text("tanggal"),
      kategoriId: text("kategoriId"),
      nominal,
      deskripsi: text("deskripsi"),
      pihakTerkait: text("pihakTerkait") || null,
      berkasId,
    });
    setSubmitting(false);
    if (result.ok) {
      clearPreview();
      onSuccess();
    } else {
      setError(result.message || "Gagal mencatat transaksi.");
    }
  };

  const close = () => {
    if (submitting) return;
    clearPreview();
    onClose();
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

        <div className="space-y-1.5 text-sm font-medium sm:col-span-2">
          <span>Jenis</span>
          <div className="grid grid-cols-2 gap-2">
            {(["MASUK", "KELUAR"] as const).map((option) => {
              const active = arah === option;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setArah(option);
                    setKategoriId("");
                  }}
                  className={cn(
                    "h-10 cursor-pointer rounded-md border text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                    active
                      ? option === "MASUK"
                        ? "border-success bg-success/10 text-success"
                        : "border-destructive bg-destructive/10 text-destructive"
                      : "border-input bg-background text-muted-foreground hover:bg-muted",
                  )}
                >
                  {option === "MASUK" ? "Pemasukan" : "Pengeluaran"}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5 text-sm font-medium sm:col-span-2">
          <span>Kategori</span>
          <CategoryCombobox
            rtId={rtId}
            arah={arah}
            categories={categories.filter((c) => c.arah === arah)}
            value={kategoriId}
            disabled={submitting}
            onChange={setKategoriId}
            onCategoryCreated={(created) =>
              setCategories((prev) =>
                prev.some((c) => c.id === created.id) ? prev : [...prev, created],
              )
            }
            onError={setError}
          />
        </div>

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
          <Textarea name="deskripsi" required maxLength={250} />
        </label>

        <div className={`${LABEL} sm:col-span-2`}>
          <label htmlFor="cash-book-proof">Nota / Bukti (opsional)</label>
          <input
            ref={fileInputRef}
            id="cash-book-proof"
            type="file"
            accept={PROOF_ACCEPT}
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
            disabled={submitting}
            className="block w-full text-sm font-normal file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-2 file:text-sm file:font-medium"
          />
          <p className="text-xs font-normal text-muted-foreground">
            JPG, PNG, WEBP, atau PDF. Maksimal {MAX_MB} MB.
          </p>

          {preview && (
            <div className="space-y-1.5 pt-1 font-normal">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Pratinjau file terpilih</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearPreview}
                  disabled={submitting}
                  className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-destructive"
                >
                  <X className="h-3.5 w-3.5" />
                  Hapus
                </Button>
              </div>
              <ProofPreview
                src={preview.url}
                href={preview.url}
                fileName={preview.file.name}
                mimeType={preview.file.type}
                maxHeightClass="max-h-52"
              />
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
}