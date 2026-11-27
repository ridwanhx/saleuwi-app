"use client";

import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useState } from "react";
import { regionApi } from "../../_services/region-api";
import type { Rt, RtFormValues, Rw } from "../../_types/region";
import { EMPTY_RT_FORM, toRtFormValues, toRtPayload } from "../../_utils/region-form";
import { RegionFormModal } from "./region-form-modal";

type Props = {
  open: boolean;
  /** null = tambah RT baru. */
  rt: Rt | null;
  rws: Rw[];
  /** RW terpilih default saat tambah. */
  defaultRwId?: string;
  onClose: () => void;
  onSuccess: (message?: string) => void;
};

export function RtFormModal({ open, rt, rws, defaultRwId, onClose, onSuccess }: Props) {
  const initial = () =>
    rt ? toRtFormValues(rt) : { ...EMPTY_RT_FORM, rwId: defaultRwId ?? rws[0]?.id ?? "" };
  const [values, setValues] = useState<RtFormValues>(initial);
  const [synced, setSynced] = useState({ open, rt });

  // Reset hanya saat modal dibuka / target edit berganti (bukan tiap rws berubah).
  if (synced.open !== open || synced.rt !== rt) {
    setSynced({ open, rt });
    if (open) setValues(initial());
  }

  return (
    <RegionFormModal
      open={open}
      title={rt ? "Edit RT" : "Tambah RT"}
      description="Nomor RT 1–999 dan unik di dalam satu RW."
      formId="rt-form"
      submit={() => {
        const payload = toRtPayload(values);
        return rt ? regionApi.updateRt(rt.id, payload) : regionApi.createRt(payload);
      }}
      onClose={onClose}
      onSuccess={onSuccess}
    >
      <Select
        aria-label="RW"
        value={values.rwId}
        onChange={(e) => setValues((prev) => ({ ...prev, rwId: e.target.value }))}
      >
        {rws.map((rw) => (
          <option key={rw.id} value={rw.id}>
            RW {rw.kode} – {rw.nama}
          </option>
        ))}
      </Select>
      <Input
        label="Nomor RT"
        type="number"
        min={1}
        max={999}
        value={values.nomor}
        onChange={(e) => setValues((prev) => ({ ...prev, nomor: e.target.value }))}
      />
      <Input
        label="Nama RT (opsional)"
        maxLength={100}
        value={values.nama}
        onChange={(e) => setValues((prev) => ({ ...prev, nama: e.target.value }))}
      />
    </RegionFormModal>
  );
}
