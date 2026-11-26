"use client";

import { Input } from "@/components/ui/input";
import { useState } from "react";
import { RW_FIELDS } from "../../_constants/region";
import { regionApi } from "../../_services/region-api";
import type { Rw, RwFormValues } from "../../_types/region";
import { EMPTY_RW_FORM, toRwFormValues, toRwPayload } from "../../_utils/region-form";
import { RegionFormModal } from "./region-form-modal";

type RwFieldKey = (typeof RW_FIELDS)[number][0];

const FIELD_COL_SPAN_CLASS: Record<RwFieldKey, string> = {
  kode: "col-span-12 sm:col-span-4",
  nama: "col-span-12 sm:col-span-8",
  kelurahan: "col-span-12 sm:col-span-6",
  kecamatan: "col-span-12 sm:col-span-6",
  kotaKabupaten: "col-span-12 sm:col-span-6",
  provinsi: "col-span-12 sm:col-span-6",
};

type Props = {
  open: boolean;
  /** null = tambah RW baru. */
  rw: Rw | null;
  onClose: () => void;
  onSuccess: (message?: string) => void;
};

export function RwFormModal({ open, rw, onClose, onSuccess }: Props) {
  const [values, setValues] = useState<RwFormValues>(() => rw ? toRwFormValues(rw) : EMPTY_RW_FORM);

  const [synced, setSynced] = useState({ open, rw });

  if (synced.open !== open || synced.rw !== rw) {
    setSynced({ open, rw });
    if (open) setValues(rw ? toRwFormValues(rw) : EMPTY_RW_FORM);
  }

  return (
    <RegionFormModal
      open={open}
      title={rw ? "Edit RW" : "Tambah RW"}
      description="Kode RW unik: 2–20 karakter huruf kapital, angka, '_' atau '-'."
      formId="rw-form"
      submit={() => {
        const payload = toRwPayload(values);
        return rw ? regionApi.updateRw(rw.id, payload) : regionApi.createRw(payload);
      }}
      onClose={onClose}
      onSuccess={onSuccess}
    >
      <div className="grid grid-cols-12 gap-4">
        {RW_FIELDS.map(([key, label]) => (
          <div key={key} className={FIELD_COL_SPAN_CLASS[key]}>
            <Input
              label={label}
              maxLength={key === "kode" ? 20 : 100}
              value={values[key]}
              onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          </div>
        ))}
      </div>
    </RegionFormModal>
  );
}