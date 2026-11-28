import type { KartuKeluargaDetail } from "../_types/civil-registry";
import {
  formatAlamat,
  formatDate,
  formatLabel,
  formatWilayah,
} from "./kk-formatters";

const STATUS_WARGA_AKTIF = ["TETAP", "KONTRAK"];

export function mapKkDetail(kk: KartuKeluargaDetail) {
  const kepala = kk.warga.find((w) => w.hubunganKeluarga === "KEPALA_KELUARGA");
  const aktif = kk.warga.filter((w) =>
    STATUS_WARGA_AKTIF.includes(w.status),
  ).length;

  return {
    id: kk.id,
    title: kepala?.namaLengkap ?? "Belum ada kepala keluarga",
    noKk: kk.noKk,
    status: kk.status,
    wilayah: formatWilayah(kk.rt),
    alamat: formatAlamat(kk),
    kodePos: kk.kodePos ?? "-",
    tanggalTerdaftar: formatDate(kk.tanggalTerdaftar),
    tanggalDikeluarkan: formatDate(kk.tanggalDikeluarkan),
    dinonaktifkanPada: formatDate(kk.dinonaktifkanPada),
    alasanNonaktif: kk.alasanNonaktif ?? "-",
    stats: {
      total: kk.warga.length,
      aktif,
      tidakAktif: kk.warga.length - aktif,
    },
    members: kk.warga.map((w) => ({
      id: w.id,
      nama: w.namaLengkap,
      hubungan: formatLabel(w.hubunganKeluarga),
      jenisKelamin: formatLabel(w.jenisKelamin),
      tanggalLahir: formatDate(w.tanggalLahir),
      status: w.status,
    })),
  };
}

export type KkDetailView = ReturnType<typeof mapKkDetail>;
