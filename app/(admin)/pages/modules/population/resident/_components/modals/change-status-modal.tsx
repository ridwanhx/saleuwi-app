"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useEffect, useState, type FormEvent } from "react";
import { STATUS_OPTIONS } from "../../_constants/resident";
import { residentApi } from "../../_services/resident-api";
import type { Resident, ResidentStatus } from "../../_types/resident";
import {
  defaultNextStatus,
  getLabel,
  isActiveHead,
  isActiveStatus,
  todayInput,
} from "../../_utils/resident-formatters";
import { FormError } from "../shared/form-error";

const CONTROL =
  "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";

type ChangeStatusModalProps = {
  target: Resident;
  onClose: () => void;
  onSuccess: (message: string) => void;
};

/** "Hapus" warga = ubah status (data & riwayat tetap tersimpan). Di-mount per target. */
export function ChangeStatusModal({ target, onClose, onSuccess }: ChangeStatusModalProps) {
  const [status, setStatus] = useState<ResidentStatus>(defaultNextStatus(target.status));
  const [tanggal, setTanggal] = useState(todayInput);
  const [keterangan, setKeterangan] = useState("");
  const [alamatTujuan, setAlamatTujuan] = useState("");
  const [kepalaBaruId, setKepalaBaruId] = useState("");
  const [members, setMembers] = useState<Resident[] | null>(null); // null = belum dimuat
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isHead = isActiveHead(target);
  const leaving = status === "PINDAH" || status === "MENINGGAL";
  const candidates = (members ?? []).filter((m) => m.id !== target.id && isActiveStatus(m.status));
  const needHead = isHead && leaving && candidates.length > 0;
  const loadingMembers = isHead && members === null;

  // Kandidat kepala keluarga baru = anggota aktif lain pada KK yang sama.
  useEffect(() => {
    if (!isHead) return;
    let active = true;
    residentApi
      .list({ kkId: target.kkId, page: 1, pageSize: 100 })
      .then((result) => {
        if (!active) return;
        if (result.ok && Array.isArray(result.data)) setMembers(result.data);
        else setError(result.message || "Gagal memuat anggota keluarga.");
      })
      .catch(() => active && setError("Gagal memuat anggota keluarga."));
    return () => {
      active = false;
    };
  }, [isHead, target.kkId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!tanggal) {
      setError("Tanggal efektif wajib diisi.");
      return;
    }
    if (needHead && !kepalaBaruId) {
      setError("Pilih kepala keluarga baru terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await residentApi.changeStatus(target.id, {
        status,
        tanggalEfektif: tanggal,
        keterangan: keterangan.trim() || null,
        alamatTujuan: status === "PINDAH" ? alamatTujuan.trim() || null : null,
        ...(needHead ? { kepalaBaruId } : {}),
      });
      if (!result.ok) {
        setError(result.message || "Gagal mengubah status warga.");
        return;
      }
      onSuccess(
        `Status ${target.namaLengkap} berhasil diubah menjadi ${getLabel(STATUS_OPTIONS, status)}.`,
      );
      onClose();
    } catch (err) {
      console.error("Gagal mengubah status warga:", err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting) onClose();
  };

  return (
    <Modal
      open
      onClose={handleClose}
      title="Ubah Status Warga"
      description={`${target.namaLengkap} saat ini berstatus ${getLabel(STATUS_OPTIONS, target.status)}. Perubahan dicatat di riwayat dan data tidak dihapus.`}
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" form="change-status-form" disabled={submitting || loadingMembers}>
            {submitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </>
      }
    >
      <form id="change-status-form" className="space-y-4" onSubmit={handleSubmit}>
        <FormError message={error} />

        <div className="space-y-1.5">
          <label htmlFor="status-baru" className="text-sm font-medium">
            Status Baru
          </label>
          <select
            id="status-baru"
            value={status}
            disabled={submitting}
            onChange={(e) => setStatus(e.target.value as ResidentStatus)}
            className={`${CONTROL} h-10`}
          >
            {STATUS_OPTIONS.filter((o) => o.id !== target.status).map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
          {status === "MENINGGAL" && (
            <p className="text-xs text-muted-foreground">
              Status Meninggal tidak dapat diubah kembali.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tanggal-efektif" className="text-sm font-medium">
            Tanggal Efektif
          </label>
          <Input
            id="tanggal-efektif"
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            disabled={submitting}
          />
        </div>

        {status === "PINDAH" && (
          <div className="space-y-1.5">
            <label htmlFor="alamat-tujuan" className="text-sm font-medium">
              Alamat Tujuan
            </label>
            <Input
              id="alamat-tujuan"
              maxLength={500}
              value={alamatTujuan}
              onChange={(e) => setAlamatTujuan(e.target.value)}
              disabled={submitting}
              placeholder="Alamat tempat tinggal baru (opsional)"
            />
          </div>
        )}

        {needHead && (
          <div className="space-y-1.5">
            <label htmlFor="kepala-baru" className="text-sm font-medium">
              Kepala Keluarga Baru
            </label>
            <select
              id="kepala-baru"
              value={kepalaBaruId}
              disabled={submitting}
              onChange={(e) => setKepalaBaruId(e.target.value)}
              className={`${CONTROL} h-10`}
            >
              <option value="">Pilih anggota keluarga</option>
              {candidates.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.namaLengkap}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">
              Warga ini kepala keluarga dan masih ada anggota aktif lain.
            </p>
          </div>
        )}

        {isHead && leaving && members !== null && candidates.length === 0 && (
          <p className="rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
            Tidak ada anggota aktif lain pada KK ini. Setelah status disimpan, nonaktifkan KK dari
            halaman Kartu Keluarga.
          </p>
        )}

        <div className="space-y-1.5">
          <label htmlFor="keterangan" className="text-sm font-medium">
            Keterangan
          </label>
          <textarea
            id="keterangan"
            rows={3}
            maxLength={1000}
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            disabled={submitting}
            placeholder="Opsional, mis. nomor surat pindah / akta kematian"
            className={`${CONTROL} min-h-20`}
          />
        </div>
      </form>
    </Modal>
  );
}
