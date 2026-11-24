import type { ActivityLog, RoleRow } from "../_types/user-detail";

// TODO: data dummy. Dipakai sebagai fallback saat data asli kosong,
// dan untuk statistik/aktivitas yang belum punya endpoint. Hapus bila API siap.
export const USER_DETAIL_PLACEHOLDER = {
  fullName: "Ahmad Fauzi",
  noKk: "3204010987650001",
  wilayah: "RT 03 / RW 05",
  memberSince: "Jan 2024",
  lastLogin: "23 Nov 2026, 16:40",
  stats: { uploadedFiles: 7, recordedActivities: 14 },
  roleAssignments: [
    {
      id: "role-1",
      roleName: "Ketua RT",
      scope: "RT 03",
      period: "01 Jan 2025 – Sekarang",
      status: "AKTIF",
    },
    {
      id: "role-2",
      roleName: "Warga",
      scope: "SELF (Mandiri)",
      period: "10 Jan 2024 – Sekarang",
      status: "AKTIF",
    },
  ] satisfies RoleRow[],
  recentActivityLogs: [
    {
      id: "ACT-104",
      module: "Berkas / Dokumen",
      summary: "Mengunggah bukti pembayaran iuran bulanan (bukti-transfer-nov.jpg)",
      date: "20 Nov 2026",
      status: "Tercatat",
    },
    {
      id: "ACT-103",
      module: "Kependudukan",
      summary: "Mencatat pembaruan status warga pada KK 3204010987650001",
      date: "12 Nov 2026",
      status: "Tercatat",
    },
    {
      id: "ACT-102",
      module: "Pelayanan Surat",
      summary: "Menyetujui pengajuan surat keterangan domisili warga",
      date: "04 Nov 2026",
      status: "Tercatat",
    },
  ] satisfies ActivityLog[],
};
