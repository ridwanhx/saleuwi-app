import {
  GOLONGAN_DARAH_OPTIONS,
  HUBUNGAN_KELUARGA_OPTIONS,
  JENIS_KELAMIN_OPTIONS,
  STATUS_OPTIONS,
  STATUS_PERKAWINAN_OPTIONS,
} from "../_constants/resident";
import type { HistoryRow, ResidentDetail } from "../_types/resident-detail";
import { formatDate, getLabel } from "./resident-formatters";

type Rt = {
  nomor?: number | null;
  rw?: { kode?: string | null; nama?: string | null } | null;
} | null;

export function formatWilayah(rt: Rt | undefined, fallback: string): string {
  const hasRt = rt?.nomor != null;
  const rwText = rt?.rw?.kode ? `RW ${rt.rw.kode}` : rt?.rw?.nama;
  if (!hasRt && !rwText) return fallback;

  const rtText = hasRt ? `RT ${String(rt?.nomor).padStart(2, "0")}` : "RT -";
  return rwText ? `${rtText} / ${rwText}` : rtText;
}

const statusLabel = (status: string) => getLabel(STATUS_OPTIONS, status);

export function mapResidentDetail(resident: ResidentDetail) {
  const kk = resident.kartuKeluarga;
  const isWna = resident.kewarganegaraan === "WNA";

  const personal: [string, string][] = [
    ["Jenis kelamin", getLabel(JENIS_KELAMIN_OPTIONS, resident.jenisKelamin)],
    ["Tempat, tanggal lahir", `${resident.tempatLahir}, ${formatDate(resident.tanggalLahir)}`],
    ["Agama", resident.agama.nama],
    ["Pendidikan", resident.pendidikan?.nama ?? "-"],
    ["Pekerjaan", resident.pekerjaan?.nama ?? "-"],
    ["Golongan darah", getLabel(GOLONGAN_DARAH_OPTIONS, resident.golonganDarah)],
    [
      "Status perkawinan",
      `${getLabel(STATUS_PERKAWINAN_OPTIONS, resident.statusPerkawinan)}${
        resident.tanggalPerkawinan ? ` (${formatDate(resident.tanggalPerkawinan)})` : ""
      }`,
    ],
    ["Kewarganegaraan", resident.kewarganegaraan],
    ...(isWna
      ? ([
          ["No. paspor", resident.noPaspor ?? "-"],
          ["No. KITAP", resident.noKitap ?? "-"],
        ] as [string, string][])
      : []),
    ["Nama ayah", resident.namaAyah ?? "-"],
    ["Nama ibu", resident.namaIbu ?? "-"],
  ];

  const history: HistoryRow[] = resident.riwayatStatus.map((h) => ({
    id: h.id,
    date: formatDate(h.tanggalEfektif),
    change: h.statusLama
      ? `${statusLabel(h.statusLama)} → ${statusLabel(h.statusBaru)}`
      : `Terdaftar sebagai ${statusLabel(h.statusBaru)}`,
    note: h.keterangan ?? "-",
    destination: h.alamatTujuan ?? "-",
  }));

  return {
    id: resident.id,
    fullName: resident.namaLengkap,
    relation: getLabel(HUBUNGAN_KELUARGA_OPTIONS, resident.hubunganKeluarga),
    status: resident.status,
    statusText: statusLabel(resident.status),
    nik: resident.nik,
    noKk: kk.noKk,
    wilayah: formatWilayah(kk.rt, "-"),
    statusSejak: formatDate(resident.statusSejak),
    phone: resident.noHp ?? "-",
    personal,
    history,
  };
}

export type ResidentDetailView = ReturnType<typeof mapResidentDetail>;
