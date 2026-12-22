"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { ExternalLink, Paperclip, Upload, X } from "lucide-react";
import { useState, type ChangeEvent, type DragEvent } from "react";
import {
  RECIPIENT_STATUS_LABEL,
  RECIPIENT_STATUSES,
} from "../../_constants/social-assistance";
import type { EntityFormState } from "../../_hooks/use-entity-form";
import { attachmentApi } from "../../_services/social-assistance-api";
import type {
  FamilyCardOption,
  Program,
  RecipientFormValues,
  RecipientStatus,
} from "../../_types/social-assistance";
import { FormError } from "../shared/form-error";
import { Field, FormSection, SELECT_CLASS, TEXTAREA_CLASS } from "../shared/form-layout";
import Link from "next/link";

const ALLOWED_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_FILE_BYTES = 1 * 1024 * 1024; // 1 MB

type RecipientFormModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  idPrefix: string;
  labels: { cancel: string; submit: string; submitting: string };
  form: EntityFormState<RecipientFormValues>;
  programs?: Program[];
  familyCards?: FamilyCardOption[];
  loadingFamilyCards?: boolean;
  locked?: { program: string; family: string };
};

export function RecipientFormModal({
  open,
  onClose,
  title,
  description,
  idPrefix,
  labels,
  form,
  programs = [],
  familyCards = [],
  loadingFamilyCards = false,
  locked,
}: RecipientFormModalProps) {
  const { values, setField, submitting } = form;
  const [uploadingFile, setUploadingFile] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const busy = submitting || uploadingFile;
  const formId = `${idPrefix}-form`;
  const activePrograms = programs.filter((p) => p.isAktif);

  const handleClose = () => {
    if (busy) return;
    setIsDragging(false);
    form.setError(null);
    onClose();
  };

  const uploadFile = async (file: File) => {
    form.setError(null);
    if (!ALLOWED_TYPES.has(file.type)) {
      form.setError("Format file tidak didukung. Gunakan PDF, JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      form.setError("Ukuran file maksimal 1 MB.");
      return;
    }

    setUploadingFile(true);
    try {
      const res = await attachmentApi.upload(file);
      if (!res.ok || !res.data) {
        form.setError(res.message ?? "Gagal mengunggah berkas.");
        return;
      }
      setField("berkasId", res.data.id);
      setField("berkasName", res.data.namaAsli);
    } catch {
      form.setError("Terjadi kesalahan jaringan saat mengunggah berkas.");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) void uploadFile(file);
  };

  const handleDragOver = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!busy) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (busy) return;
    const file = e.dataTransfer.files?.[0];
    if (file) void uploadFile(file);
  };

  const clearAttachment = () => {
    setField("berkasId", "");
    setField("berkasName", "");
  };

  const formatKkLabel = (kk: FamilyCardOption) =>
    `${kk.noKk} – ${kk.kepalaKeluarga?.namaLengkap ?? "Belum ada kepala keluarga"} · ${kk.alamatJalan} No. ${kk.nomorRumah}`;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      description={description}
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={busy}>
            {labels.cancel}
          </Button>
          <Button type="submit" form={formId} disabled={busy}>
            {submitting ? labels.submitting : labels.submit}
          </Button>
        </>
      }
    >
      <form id={formId} className="space-y-5 px-1 py-1" onSubmit={form.handleSubmit}>
        <FormError message={form.error} />

        <FormSection title="Program & Kartu Keluarga">
          {locked ? (
            <>
              <Field id={`${idPrefix}-program`} label="Program Bansos" className="sm:col-span-2">
                <Input id={`${idPrefix}-program`} value={locked.program} disabled readOnly />
              </Field>
              <Field id={`${idPrefix}-kk`} label="Kartu Keluarga" className="sm:col-span-2">
                <Input id={`${idPrefix}-kk`} value={locked.family} disabled readOnly />
              </Field>
            </>
          ) : (
            <>
              <Field
                id={`${idPrefix}-program`}
                label="Program Bansos"
                hint="Hanya program aktif yang ditampilkan."
                className="sm:col-span-2"
              >
                <select
                  id={`${idPrefix}-program`}
                  value={values.programBansosId}
                  onChange={(e) => setField("programBansosId", e.target.value)}
                  disabled={busy}
                  className={SELECT_CLASS}
                >
                  <option value="">Pilih program</option>
                  {activePrograms.map((program) => (
                    <option key={program.id} value={program.id}>
                      {program.nama}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                id={`${idPrefix}-kkId`}
                label="Kartu Keluarga"
                hint="Hanya Kartu Keluarga berstatus aktif di wilayah Anda yang ditampilkan."
                className="sm:col-span-2"
              >
                <select
                  id={`${idPrefix}-kkId`}
                  value={values.kkId}
                  onChange={(e) => setField("kkId", e.target.value)}
                  disabled={busy || loadingFamilyCards}
                  className={SELECT_CLASS}
                >
                  <option value="">
                    {loadingFamilyCards ? "Memuat daftar Kartu Keluarga..." : "Pilih Kartu Keluarga"}
                  </option>
                  {familyCards.map((kk) => (
                    <option key={kk.id} value={kk.id}>
                      {formatKkLabel(kk)}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          )}
        </FormSection>

        <FormSection title="Periode & Status">
          <Field id={`${idPrefix}-periodeMulai`} label="Periode Mulai">
            <Input
              id={`${idPrefix}-periodeMulai`}
              type="date"
              value={values.periodeMulai}
              onChange={(e) => setField("periodeMulai", e.target.value)}
              disabled={busy}
            />
          </Field>

          <Field
            id={`${idPrefix}-periodeSelesai`}
            label="Periode Selesai"
            hint="Kosongkan bila belum berakhir."
          >
            <Input
              id={`${idPrefix}-periodeSelesai`}
              type="date"
              min={values.periodeMulai || undefined}
              value={values.periodeSelesai}
              onChange={(e) => setField("periodeSelesai", e.target.value)}
              disabled={busy}
            />
          </Field>

          <Field id={`${idPrefix}-status`} label="Status Penerimaan" className="sm:col-span-2">
            <select
              id={`${idPrefix}-status`}
              value={values.status}
              onChange={(e) => setField("status", e.target.value as RecipientStatus)}
              disabled={busy}
              className={SELECT_CLASS}
            >
              {RECIPIENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {RECIPIENT_STATUS_LABEL[status]}
                </option>
              ))}
            </select>
          </Field>
        </FormSection>

        <FormSection title="Keterangan & Dokumen Pendukung">
          <Field id={`${idPrefix}-noReferensi`} label="No. Referensi" className="sm:col-span-2">
            <Input
              id={`${idPrefix}-noReferensi`}
              type="text"
              maxLength={60}
              placeholder="Nomor surat / SK / kartu penerima"
              value={values.noReferensi}
              onChange={(e) => setField("noReferensi", e.target.value)}
              disabled={busy}
            />
          </Field>

          <Field
            id={`${idPrefix}-berkas`}
            label="Dokumen Pendukung"
            hint="Format PDF, JPG, PNG, atau WEBP (maks. 1 MB)."
            className="sm:col-span-2"
          >
            {values.berkasId ? (
              <div className="flex items-center justify-between gap-2 rounded-md border border-input bg-muted/30 px-3 py-2 text-sm">
                <div className="flex min-w-0 items-center gap-2">
                  <Paperclip className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate font-medium">
                    {values.berkasName || "Berkas terlampir"}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Link
                    href={`/api/attachments/${values.berkasId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-primary hover:bg-muted"
                  >
                    Lihat <ExternalLink className="h-3 w-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={clearAttachment}
                    disabled={busy}
                    aria-label="Hapus lampiran"
                    className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor={`${idPrefix}-berkas`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed px-4 py-6 text-center text-xs transition-colors",
                  isDragging
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-input bg-background text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                  busy && "pointer-events-none opacity-60"
                )}
              >
                <Upload className="h-5 w-5" />
                <span className="font-medium">
                  {uploadingFile
                    ? "Mengunggah berkas..."
                    : isDragging
                      ? "Lepaskan file di sini"
                      : "Seret & lepas berkas ke sini, atau klik untuk memilih"}
                </span>
                <input
                  id={`${idPrefix}-berkas`}
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={busy}
                  className="sr-only"
                />
              </label>
            )}
          </Field>

          <Field id={`${idPrefix}-catatan`} label="Catatan" className="sm:col-span-2">
            <textarea
              id={`${idPrefix}-catatan`}
              maxLength={1000}
              rows={3}
              placeholder="Catatan tambahan (opsional)"
              value={values.catatan}
              onChange={(e) => setField("catatan", e.target.value)}
              disabled={busy}
              className={TEXTAREA_CLASS}
            />
          </Field>
        </FormSection>
      </form>
    </Modal>
  );
}