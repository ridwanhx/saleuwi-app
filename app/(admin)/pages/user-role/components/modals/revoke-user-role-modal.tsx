"use client";

import { useState, type FormEvent } from "react";
import { UserRoleItem } from "../../_types/user-role";
import { FormError } from "../shared/form-error";
import { RevokeUserRolePreview } from "./revoke-user-role-preview";

interface RevokeUserRoleModalProps {
  open: boolean;
  item: UserRoleItem | null;
  submitting?: boolean;
  onConfirm: (id: string, berlakuSampai?: string) => Promise<unknown>;
  onClose: () => void;
}

interface RevokeUserRoleModalBodyProps {
  item: UserRoleItem;
  submitting: boolean;
  onConfirm: (id: string, berlakuSampai?: string) => Promise<unknown>;
  onClose: () => void;
}

function RevokeUserRoleModalBody({
  item,
  submitting,
  onConfirm,
  onClose,
}: RevokeUserRoleModalBodyProps) {
  const [berlakuSampai, setBerlakuSampai] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [error, setError] = useState<string | undefined>(undefined);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (berlakuSampai && new Date(berlakuSampai) < new Date(item.berlakuMulai)) {
      setError("Tanggal pencabutan tidak boleh sebelum tanggal berlaku mulai");
      return;
    }

    setError(undefined);
    await onConfirm(item.id, berlakuSampai || undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-lg border bg-white p-5 shadow-lg">
        <div className="flex items-center justify-between border-b pb-3">
          <h2 className="text-base font-semibold text-neutral-900">
            Cabut Penugasan Role
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-neutral-500 hover:text-neutral-800"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-sm">
          <p className="text-neutral-600">
            Role ini akan dinonaktifkan (`isAktif = false`) dan riwayat penugasannya
            tetap tersimpan.
          </p>

          <RevokeUserRolePreview item={item} />

          <div>
            <label className="mb-1 block font-medium text-neutral-700">
              Tanggal Berakhir / Dicabut
            </label>
            <input
              type="date"
              value={berlakuSampai}
              disabled={submitting}
              onChange={(e) => {
                setBerlakuSampai(e.target.value);
                setError(undefined);
              }}
              className="w-full rounded-md border px-3 py-1.5"
            />
            <FormError message={error} />
          </div>

          <div className="flex justify-end gap-2 border-t pt-3">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-md border px-3.5 py-1.5 text-sm font-medium hover:bg-neutral-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-red-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              {submitting ? "Mencabut..." : "Cabut Role"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function RevokeUserRoleModal({
  open,
  item,
  submitting = false,
  onConfirm,
  onClose,
}: RevokeUserRoleModalProps) {
  if (!open || !item) return null;

  return (
    <RevokeUserRoleModalBody
      key={item.id}
      item={item}
      submitting={submitting}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
}