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
  idPrefix: string;
  labels: { cancel: string; submit: string; submitting: string };
  form: ResidentFormState;
  references: ReferencesState;
  kkOptions?: KkOption[];
  loading?: boolean;
};

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="border-b border-border/60 pb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      <div className="grid gap-3.5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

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

  const bind = (name: keyof ResidentFormValues) => ({
    id: `${idPrefix}-${name}`,
    value: values[name],
    disabled: busy,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setField(name, e.target.value as never),
  });

  const field = (
    name: keyof ResidentFormValues,
    label: string,
    control: ReactNode,
    options?: { className?: string; hint?: string }
  ) => (
    <div className={cn("space-y-1.5", options?.className)}>
      <label htmlFor={`${idPrefix}-${name}`} className="block text-sm font-medium leading-none">
        {label}
      </label>
      {control}
      {options?.hint && <p className="text-xs text-muted-foreground">{options.hint}</p>}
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
    `${kk.noKk} – ${kk.kepalaKeluarga?.namaLengkap ?? "Belum ada kepala keluarga"} · ${kk.alamatJalan} No. ${kk.nomorRumah}`;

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
        className="max-h-[65vh] space-y-6 overflow-y-auto px-1 py-1"
        onSubmit={form.handleSubmit}
      >
        <FormError message={form.error} />

        {loading && (
          <div className="rounded-md border border-border/60 bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            Memuat data warga...
          </div>
        )}

        <FormSection title="Identitas Pribadi">
          {isCreate &&
            field(
              "kkId",
              "Kartu Keluarga",
              select(
                "kkId",
                kkOptions.map((kk) => ({ value: kk.id, label: kkLabel(kk) })),
                "Pilih Kartu Keluarga"
              ),
              { className: "sm:col-span-2" }
            )}

          {field(
            "nik",
            "NIK",
            <Input
              {...bind("nik")}
              inputMode="numeric"
              maxLength={16}
              placeholder={isCreate ? "16 digit NIK" : "Kosongkan jika tidak diubah"}
            />,
            !isCreate ? { hint: "NIK tersimpan disamarkan. Isi 16 digit hanya jika ingin mengganti." } : undefined
          )}

          {field(
            "namaLengkap",
            "Nama Lengkap",
            <Input {...bind("namaLengkap")} maxLength={150} placeholder="Nama sesuai KK" />
          )}

          {field(
            "tempatLahir",
            "Tempat Lahir",
            <Input {...bind("tempatLahir")} maxLength={100} placeholder="Kota/kabupaten lahir" />
          )}

          {field(
            "tanggalLahir",
            "Tanggal Lahir",
            <Input {...bind("tanggalLahir")} type="date" max={todayInput()} />
          )}

          {field("jenisKelamin", "Jenis Kelamin", select("jenisKelamin", fromConst(JENIS_KELAMIN_OPTIONS)))}

          {field("golonganDarah", "Golongan Darah", select("golonganDarah", fromConst(GOLONGAN_DARAH_OPTIONS), "-"))}
        </FormSection>

        <FormSection title="Sosial, Pendidikan & Kontak">
          {field("agamaId", "Agama", select("agamaId", fromRef(references.agama), "Pilih agama"))}
          {field("pendidikanId", "Pendidikan", select("pendidikanId", fromRef(references.pendidikan), "-"))}
          {field("pekerjaanId", "Pekerjaan", select("pekerjaanId", fromRef(references.pekerjaan), "-"))}
          {field("noHp", "No. HP", <Input {...bind("noHp")} type="tel" maxLength={20} placeholder="08xxxxxxxxxx" />)}
        </FormSection>

        <FormSection title="Keluarga & Status Kependudukan">
          {field(
            "hubunganKeluarga",
            "Hubungan dalam Keluarga",
            select("hubunganKeluarga", fromConst(HUBUNGAN_KELUARGA_OPTIONS))
          )}

          {field(
            "kewarganegaraan",
            "Kewarganegaraan",
            select("kewarganegaraan", fromConst(KEWARGANEGARAAN_OPTIONS))
          )}

          {values.kewarganegaraan === "WNA" && (
            <>
              {field("noPaspor", "No. Paspor", <Input {...bind("noPaspor")} maxLength={30} />)}
              {field("noKitap", "No. KITAP", <Input {...bind("noKitap")} maxLength={30} />)}
            </>
          )}

          {field(
            "statusPerkawinan",
            "Status Perkawinan",
            select("statusPerkawinan", fromConst(STATUS_PERKAWINAN_OPTIONS))
          )}

          {field("tanggalPerkawinan", "Tanggal Perkawinan", <Input {...bind("tanggalPerkawinan")} type="date" />)}

          {field("namaAyah", "Nama Ayah", <Input {...bind("namaAyah")} maxLength={150} />)}
          {field("namaIbu", "Nama Ibu", <Input {...bind("namaIbu")} maxLength={150} />)}

          {isCreate && (
            <>
              {field(
                "status",
                "Status Tinggal",
                select("status", fromConst(STATUS_OPTIONS.filter((s) => isActiveStatus(s.id))))
              )}
              {field("statusSejak", "Berlaku Sejak", <Input {...bind("statusSejak")} type="date" />)}
            </>
          )}
        </FormSection>

        {references.agama.length === 0 && (
          <p
            role={references.error ? "alert" : undefined}
            className={cn(
              "text-xs",
              references.error ? "text-destructive" : "text-muted-foreground"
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