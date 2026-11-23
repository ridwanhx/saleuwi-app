import { PageHeader } from "@/components/layout/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GradientCard } from "@/components/ui/gradient-card";
import { ClipboardList, FileUp, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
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

function UserIdRowFallback() {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground">User ID</span>
      <span className="inline-block h-4 w-36 animate-pulse rounded bg-muted" />
    </div>
  );
}

async function UserIdRow({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground">User ID</span>
      <span className="truncate font-mono text-xs">{id}</span>
    </div>
  );
}

export default function UserDetailPage({ params }: PageProps) {
  const user = staticUserDetail;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageHeader
          title="Detail User"
          description="Informasi akun pengguna, relasi kependudukan, peran wilayah, dan ringkasan aktivitas."
        />
        <Button>
          <Link href="/pages/user/list" className="flex items-center justify-between gap-2">
            Kembali
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardContent className="p-5 text-center">
            <Avatar name={user.fullName} size="lg" className="m-auto" />
            <h2 className="mt-3 text-lg font-semibold">{user.fullName}</h2>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <p className="text-sm text-muted-foreground">{user.phone}</p>
            <Badge variant="success" className="mt-2">
              {user.accountStatus}
            </Badge>

            <div className="mt-4 space-y-2 border-t border-border pt-4 text-left text-sm">
              <Suspense fallback={<UserIdRowFallback />}>
                <UserIdRow params={params} />
              </Suspense>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">NIK</span>
                <span className="font-mono text-xs">{user.nik}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">No. KK</span>
                <span className="font-mono text-xs">{user.noKk}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Wilayah</span>
                <span>{user.wilayah}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Terdaftar sejak</span>
                <span>{user.memberSince}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Login terakhir</span>
                <span>{user.lastLogin}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            <GradientCard
              title="Peran Aktif"
              value={String(user.stats.activeRoles)}
              change={8}
              variant="primary"
              icon={<ShieldCheck className="h-4 w-4" />}
            />
            <GradientCard
              title="Berkas Diunggah"
              value={String(user.stats.uploadedFiles)}
              change={12.5}
              variant="success"
              icon={<FileUp className="h-4 w-4" />}
            />
            <GradientCard
              title="Catatan Tercatat"
              value={String(user.stats.recordedActivities)}
              change={4.2}
              variant="sunset"
              icon={<ClipboardList className="h-4 w-4" />}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Penugasan Peran & Wilayah</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="data-table w-full text-sm">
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
                    {user.roleAssignments.map((roleItem) => (
                      <tr
                        key={roleItem.id}
                        className="border-b border-border last:border-0 hover:bg-muted/50"
                      >
                        <td className="px-4 py-3 font-medium">{roleItem.roleName}</td>
                        <td className="px-4 py-3 text-muted-foreground">{roleItem.scope}</td>
                        <td className="px-4 py-3 text-muted-foreground">{roleItem.period}</td>
                        <td className="px-4 py-3">
                          <Badge variant="success">{roleItem.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Aktivitas Terakhir User</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="data-table w-full text-sm">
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
                    {user.recentActivityLogs.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-border last:border-0 hover:bg-muted/50"
                      >
                        <td className="px-4 py-3 font-medium">{item.module}</td>
                        <td className="px-4 py-3 text-muted-foreground">{item.summary}</td>
                        <td className="px-4 py-3 text-muted-foreground">{item.date}</td>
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
    </div>
  );
}