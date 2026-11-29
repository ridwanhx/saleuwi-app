"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import type { ChangeEvent, ReactNode } from "react";
import {
  GOLONGAN_DARAH_OPTIONS,
  HUBUNGAN_KELUARGA_OPTIONS,
  JENIS_KELAMIN_OPTIONS,
  KEWARGANEGARAAN_OPTIONS,
  STATUS_OPTIONS,
  STATUS_PERKAWINAN_OPTIONS,
} from "../../_constants/resident";
import type { ResidentFormState } from "../../_hooks/use-resident-form";
import type { FormMode, KkOption, RefItem, ReferencesState, ResidentFormValues } from "../../_types/resident";
import { isActiveStatus, todayInput } from "../../_utils/resident-formatters";
import { FormError } from "../shared/form-error";

const CONTROL =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";

type Option = { value: string; label: string };
const fromConst = (items: readonly { id: string; label: string }[]): Option[] =>
  items.map((i) => ({ value: i.id, label: i.label }));
const fromRef = (items: RefItem[]): Option[] =>
  items.map((i) => ({ value: String(i.id), label: i.nama }));

type ResidentFormModalProps = {
  open: boolean;
  onClose: () => void;
  mode: FormMode;
  title: string;
  description: string;
  /** Prefix id form & input, mis. "create-resident" -> id="create-resident-nik". */
  idPrefix: string;
  labels: { cancel: string; submit: string; submitting: string };
  form: ResidentFormState;
  references: ReferencesState;
  /** Hanya saat tambah: pilihan Kartu Keluarga aktif. */
  kkOptions?: KkOption[];
  /** Data awal sedang dimuat (edit). */
  loading?: boolean;
};

export function ResidentFormModal({
  open,
  onClose,
  mode,
  title,
  description,
  idPrefix,
  labels,
  form,
  references,
  kkOptions = [],
  loading = false,
}: ResidentFormModalProps) {
  const { values, setField, submitting } = form;
  const busy = submitting || loading;
  const formId = `${idPrefix}-form`;
  const isCreate = mode === "create";

  const handleClose = () => {
    if (submitting) return;
    form.setError(null);
    onClose();
  };

  // Props umum tiap kontrol: id, nilai, disabled, onChange (satu cast untuk semua field).
  const bind = (name: keyof ResidentFormValues) => ({
    id: `${idPrefix}-${name}`,
    value: values[name],
    disabled: busy,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setField(name, e.target.value as never),
  });

  const field = (name: keyof ResidentFormValues, label: string, control: ReactNode, className?: string) => (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={`${idPrefix}-${name}`} className="text-sm font-medium">
        {label}
      </label>
      {control}
    </div>
  );

  const select = (name: keyof ResidentFormValues, options: Option[], placeholder?: string) => (
    <select {...bind(name)} className={CONTROL}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );

  const kkLabel = (kk: KkOption) =>
    `${kk.noKk} — ${kk.kepalaKeluarga?.namaLengkap ?? "Belum ada kepala keluarga"} · ${kk.alamatJalan} No. ${kk.nomorRumah}`;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      description={description}
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            {labels.cancel}
          </Button>
          <Button type="submit" form={formId} disabled={busy}>
            {submitting ? labels.submitting : labels.submit}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        className="grid max-h-[60vh] gap-4 overflow-y-auto pr-1 sm:grid-cols-2"
        onSubmit={form.handleSubmit}
      >
        <div className="sm:col-span-2">
          <FormError message={form.error} />
        </div>

        {isCreate &&
          field(
            "kkId",
            "Kartu Keluarga",
            select("kkId", kkOptions.map((kk) => ({ value: kk.id, label: kkLabel(kk) })), "Pilih Kartu Keluarga"),
            "sm:col-span-2",
          )}

        {field(
          "nik",
          isCreate ? "NIK" : "NIK (kosongkan bila tidak diubah)",
          <Input
            {...bind("nik")}
            inputMode="numeric"
            maxLength={16}
            placeholder={isCreate ? "16 digit NIK" : "NIK tersimpan tidak ditampilkan"}
          />,
        )}
        {field(
          "namaLengkap",
          "Nama Lengkap",
          <Input {...bind("namaLengkap")} maxLength={150} placeholder="Nama sesuai KK" />,
        )}

        {field("jenisKelamin", "Jenis Kelamin", select("jenisKelamin", fromConst(JENIS_KELAMIN_OPTIONS)))}
        {field("golonganDarah", "Golongan Darah", select("golonganDarah", fromConst(GOLONGAN_DARAH_OPTIONS), "-"))}

        {field(
          "tempatLahir",
          "Tempat Lahir",
          <Input {...bind("tempatLahir")} maxLength={100} placeholder="Kota/kabupaten lahir" />,
        )}
        {field(
          "tanggalLahir",
          "Tanggal Lahir",
          <Input {...bind("tanggalLahir")} type="date" max={todayInput()} />,
        )}

        {field("agamaId", "Agama", select("agamaId", fromRef(references.agama), "Pilih agama"))}
        {field("pendidikanId", "Pendidikan", select("pendidikanId", fromRef(references.pendidikan), "-"))}
        {field("pekerjaanId", "Pekerjaan", select("pekerjaanId", fromRef(references.pekerjaan), "-"))}
        {field("noHp", "No. HP", <Input {...bind("noHp")} type="tel" maxLength={20} placeholder="08xxxxxxxxxx" />)}

        {field(
          "statusPerkawinan",
          "Status Perkawinan",
          select("statusPerkawinan", fromConst(STATUS_PERKAWINAN_OPTIONS)),
        )}
        {field("tanggalPerkawinan", "Tanggal Perkawinan", <Input {...bind("tanggalPerkawinan")} type="date" />)}

        {field(
          "hubunganKeluarga",
          "Hubungan dalam Keluarga",
          select("hubunganKeluarga", fromConst(HUBUNGAN_KELUARGA_OPTIONS)),
        )}
        {field(
          "kewarganegaraan",
          "Kewarganegaraan",
          select("kewarganegaraan", fromConst(KEWARGANEGARAAN_OPTIONS)),
        )}

        {values.kewarganegaraan === "WNA" && (
          <>
            {field("noPaspor", "No. Paspor", <Input {...bind("noPaspor")} maxLength={30} />)}
            {field("noKitap", "No. KITAP", <Input {...bind("noKitap")} maxLength={30} />)}
          </>
        )}

        {field("namaAyah", "Nama Ayah", <Input {...bind("namaAyah")} maxLength={150} />)}
        {field("namaIbu", "Nama Ibu", <Input {...bind("namaIbu")} maxLength={150} />)}

        {isCreate && (
          <>
            {field(
              "status",
              "Status Tinggal",
              select("status", fromConst(STATUS_OPTIONS.filter((s) => isActiveStatus(s.id)))),
            )}
            {field("statusSejak", "Berlaku Sejak", <Input {...bind("statusSejak")} type="date" />)}
          </>
        )}

        {references.agama.length === 0 && (
          <p
            role={references.error ? "alert" : undefined}
            className={cn(
              "text-xs sm:col-span-2",
              references.error ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {references.error ??
              "Data referensi agama masih kosong. Pastikan seeder referensi sudah dijalankan."}
          </p>
        )}
      </form>
    </Modal>
  );
}
