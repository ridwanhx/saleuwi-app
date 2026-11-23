import { PageHeader } from "@/components/layout/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GradientCard } from "@/components/ui/gradient-card";
import { retrieveUserById } from "@/services/user.service";
import { ClipboardList, FileUp, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Detail User",
};

const staticUserDetail = {
  fullName: "Ahmad Fauzi",
  email: "ahmad.fauzi@example.com",
  phone: "+62 812-3456-7890",
  nik: "3204012345670001",
  noKk: "3204010987650001",
  wilayah: "RT 03 / RW 05",
  wargaStatus: "TETAP",
  accountStatus: "AKTIF",
  memberSince: "Jan 2024",
  lastLogin: "23 Nov 2026, 16:40",
  stats: {
    activeRoles: 2,
    uploadedFiles: 7,
    recordedActivities: 14,
  },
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
  ],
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
  ],
};

function formatShortMonthYear(date: Date | string | null | undefined, fallback: string) {
  if (!date) return fallback;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return new Intl.DateTimeFormat("id-ID", {
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function formatFullDateTime(date: Date | string | null | undefined, fallback: string) {
  if (!date) return fallback;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function formatDateOnly(date: Date | string | null | undefined) {
  if (!date) return "Sekarang";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Sekarang";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function getStatusBadgeVariant(status: string): "success" | "warning" | "info" {
  switch (status.toUpperCase()) {
    case "AKTIF":
      return "success";
    case "TERKUNCI":
    case "NONAKTIF":
      return "warning";
    default:
      return "info";
  }
}

function UserDetailFallback() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="space-y-4 p-5 sm:p-6">
            <div className="mx-auto h-16 w-16 animate-pulse rounded-full bg-muted" />
            <div className="mx-auto h-5 w-40 animate-pulse rounded bg-muted" />
            <div className="mx-auto h-4 w-48 animate-pulse rounded bg-muted" />
            <div className="space-y-2.5 border-t border-border pt-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="flex justify-between gap-4">
                  <span className="h-4 w-24 animate-pulse rounded bg-muted" />
                  <span className="h-4 w-32 animate-pulse rounded bg-muted" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <div className="space-y-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-28 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
          <div className="h-56 animate-pulse rounded-xl bg-muted" />
          <div className="h-56 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    </div>
  );
}

async function UserDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let realUser: Awaited<ReturnType<typeof retrieveUserById>> | null = null;
  try {
    realUser = await retrieveUserById(id);
  } catch (error) {
    if (error instanceof Error && error.message === "USER_NOT_FOUND") {
      notFound();
    }
    throw error;
  }

  const fullName = realUser.warga?.namaLengkap || staticUserDetail.fullName;
  const email = realUser.email ?? "-";
  const phone = realUser.noHp ?? "-";
  const nik = realUser.nik ?? realUser.warga?.id ?? "-";
  const noKk = realUser.warga?.kartuKeluarga?.noKk ?? staticUserDetail.noKk;

  const rtNomor = realUser.warga?.kartuKeluarga?.rt?.nomor;
  const rwKode = realUser.warga?.kartuKeluarga?.rt?.rw?.kode;
  const rwNama = realUser.warga?.kartuKeluarga?.rt?.rw?.nama;
  const wilayah =
    rtNomor !== undefined || rwKode || rwNama
      ? `${rtNomor !== undefined ? `RT ${String(rtNomor).padStart(2, "0")}` : "RT -"}${
          rwKode || rwNama ? ` / ${rwKode ? `RW ${rwKode}` : rwNama}` : ""
        }`
      : staticUserDetail.wilayah;

  const accountStatus = realUser.status;
  const memberSince = formatShortMonthYear(
    realUser.createdAt,
    staticUserDetail.memberSince
  );
  const lastLogin = realUser.lastLoginAt
    ? formatFullDateTime(realUser.lastLoginAt, staticUserDetail.lastLogin)
    : "Belum pernah login";

  const activeRolesCount = realUser.userRoles.length;

  const roleRows =
    realUser.userRoles.length > 0
      ? realUser.userRoles.map((ur) => {
          const scopeText =
            ur.role.levelScope === "SELF"
              ? "SELF (Mandiri)"
              : ur.rtId
              ? `RT (${ur.rtId.slice(0, 8)}...)`
              : ur.rwId
              ? `RW (${ur.rwId.slice(0, 8)}...)`
              : ur.role.levelScope;

          const periodText = `${formatDateOnly(ur.berlakuMulai)} – ${
            ur.berlakuSampai ? formatDateOnly(ur.berlakuSampai) : "Sekarang"
          }`;

          return {
            id: ur.id,
            roleName: ur.role.nama || ur.role.kode || "Peran",
            scope: scopeText,
            period: periodText,
            status: ur.isAktif ? "AKTIF" : "NONAKTIF",
          };
        })
      : staticUserDetail.roleAssignments;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Profil & Identitas Utama */}
      <Card className="h-fit lg:col-span-1">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col items-center text-center">
            <Avatar name={fullName} size="lg" className="mx-auto shrink-0" />
            <h2 className="mt-3 w-full truncate text-base font-semibold sm:text-lg">
              {fullName}
            </h2>
            <p className="mt-0.5 w-full break-all text-xs text-muted-foreground sm:text-sm">
              {email}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
              {phone}
            </p>
            <Badge variant={getStatusBadgeVariant(accountStatus)} className="mt-2.5">
              {accountStatus}
            </Badge>
          </div>

          <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-xs sm:text-sm">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="shrink-0 text-muted-foreground">User ID</span>
              <span className="break-all font-mono text-xs sm:text-right">
                {realUser.id}
              </span>
            </div>

            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="shrink-0 text-muted-foreground">NIK</span>
              <span className="break-all font-mono text-xs sm:text-right">
                {nik}
              </span>
            </div>

            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="shrink-0 text-muted-foreground">No. KK</span>
              <span className="break-all font-mono text-xs sm:text-right">
                {noKk}
              </span>
            </div>

            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="shrink-0 text-muted-foreground">Wilayah</span>
              <span className="font-medium sm:text-right">{wilayah}</span>
            </div>

            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="shrink-0 text-muted-foreground">Terdaftar sejak</span>
              <span className="sm:text-right">{memberSince}</span>
            </div>

            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="shrink-0 text-muted-foreground">Login terakhir</span>
              <span className="sm:text-right">{lastLogin}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Kolom Kanan: Statistik, Peran Wilayah, dan Aktivitas */}
      <div className="min-w-0 space-y-6 lg:col-span-2">
        <div className="grid gap-4 sm:grid-cols-3">
          <GradientCard
            title="Peran Aktif"
            value={String(activeRolesCount)}
            change={8}
            variant="primary"
            icon={<ShieldCheck className="h-4 w-4" />}
          />
          <GradientCard
            title="Berkas Diunggah"
            value={String(staticUserDetail.stats.uploadedFiles)}
            change={12.5}
            variant="success"
            icon={<FileUp className="h-4 w-4" />}
          />
          <GradientCard
            title="Catatan Tercatat"
            value={String(staticUserDetail.stats.recordedActivities)}
            change={4.2}
            variant="sunset"
            icon={<ClipboardList className="h-4 w-4" />}
          />
        </div>

        {/* Penugasan Peran & Wilayah (Real dari userRoles, fallback ke dummy jika kosong) */}
        <Card className="min-w-0">
          <CardHeader className="px-4 py-4 sm:px-6">
            <CardTitle className="text-base sm:text-lg">
              Penugasan Peran & Wilayah
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="w-full overflow-x-auto">
              <table className="data-table w-full min-w-135 text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Peran
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Scope
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Periode
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {roleRows.map((roleItem) => (
                    <tr
                      key={roleItem.id}
                      className="border-b border-border last:border-0 hover:bg-muted/50"
                    >
                      <td className="px-4 py-3 font-medium">{roleItem.roleName}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {roleItem.scope}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                        {roleItem.period}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadgeVariant(roleItem.status)}>
                          {roleItem.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Aktivitas Terakhir User (Masih dummy dari staticUserDetail) */}
        <Card className="min-w-0">
          <CardHeader className="px-4 py-4 sm:px-6">
            <CardTitle className="text-base sm:text-lg">
              Aktivitas Terakhir User
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="w-full overflow-x-auto">
              <table className="data-table w-full min-w-150 text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Modul
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Ringkasan
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Tanggal
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {staticUserDetail.recentActivityLogs.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-border last:border-0 hover:bg-muted/50"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-medium">
                        {item.module}
                      </td>
                      <td className="min-w-55 px-4 py-3 text-muted-foreground">
                        {item.summary}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                        {item.date}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="info">{item.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function UserDetailPage({ params }: PageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <PageHeader
          title="Detail User"
          description="Informasi akun pengguna, relasi kependudukan, peran wilayah, dan ringkasan aktivitas."
        />
        <Button className="w-full shrink-0 sm:w-auto">
          <Link
            href="/pages/user"
            className="flex w-full items-center justify-center gap-2"
          >
            Kembali
          </Link>
        </Button>
      </div>

      <Suspense fallback={<UserDetailFallback />}>
        <UserDetailContent params={params} />
      </Suspense>
    </div>
  );
}