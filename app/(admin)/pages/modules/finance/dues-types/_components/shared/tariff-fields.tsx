import { Input } from "@/components/ui/input";
import type { TariffFormValues } from "../../_types/dues-type";
import { Field } from "./form-field";

type TariffFieldsProps = {
  idPrefix: string;
  values: TariffFormValues;
  disabled: boolean;
  onChange: <K extends keyof TariffFormValues>(key: K, value: TariffFormValues[K]) => void;
};

/** Field tarif; dipakai form create (tarif awal) dan modal tambah tarif. */
export function TariffFields({ idPrefix, values, disabled, onChange }: TariffFieldsProps) {
  return (
    <>
      <Field id={`${idPrefix}-kategori`} label="Nama Kategori">
        <Input
          id={`${idPrefix}-kategori`}
          type="text"
          maxLength={60}
          placeholder="mis. Status Tetap"
          value={values.namaKategori}
          onChange={(e) => onChange("namaKategori", e.target.value)}
          disabled={disabled}
        />
      </Field>

      <Field id={`${idPrefix}-nominal`} label="Nominal (Rp)" hint="Bilangan bulat tanpa titik.">
        <Input
          id={`${idPrefix}-nominal`}
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          placeholder="25000"
          value={values.nominal}
          onChange={(e) => onChange("nominal", e.target.value)}
          disabled={disabled}
        />
      </Field>

      <Field id={`${idPrefix}-mulai`} label="Berlaku Mulai">
        <Input
          id={`${idPrefix}-mulai`}
          type="date"
          value={values.berlakuMulai}
          onChange={(e) => onChange("berlakuMulai", e.target.value)}
          disabled={disabled}
        />
      </Field>

      <Field id={`${idPrefix}-sampai`} label="Berlaku Sampai" hint="Kosongkan bila tanpa batas waktu.">
        <Input
          id={`${idPrefix}-sampai`}
          type="date"
          min={values.berlakuMulai || undefined}
          value={values.berlakuSampai}
          onChange={(e) => onChange("berlakuSampai", e.target.value)}
          disabled={disabled}
        />
      </Field>
    </>
  );
}
