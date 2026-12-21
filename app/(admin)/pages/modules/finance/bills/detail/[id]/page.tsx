import { ForbiddenState } from "@/components/auth/forbidden-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getScopeFilters, hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { retrieveTagihanById } from "@/services/finance/billing/retrieve-bill-by-id";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { formatDate, formatPeriode, formatRupiah } from "../../_utils/bills-formatters";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Detail Tagihan",
};

async function BillDetailContent({ params }: PageProps) {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "tagihan:read")) {
    return (
      <ForbiddenState
        title="Akses Detail Tagihan Ditolak"
        description="Halaman ini hanya dapat diakses oleh pengurus keuangan dan warga terdaftar."
      />
    );
  }

  const { id } = await params;
  const scope = getScopeFilters(user!, user!.roles);
  const maskNoKk = !hasPermission(user, "residents:read_sensitive");
  const bill = await retrieveTagihanById(id, { scope, maskNoKk });

  if (!bill) notFound();

  const kk = bill.kartuKeluarga;
  const headName = kk.kepalaKeluarga?.namaLengkap ?? "-";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Informasi Tagihan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Jenis Iuran:</span>{" "}
              <span className="font-medium">{bill.jenisIuran.nama}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Periode:</span>{" "}
              <span className="font-medium">{formatPeriode(String(bill.periode))}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Nominal:</span>{" "}
              <span className="font-semibold">{formatRupiah(bill.nominal)}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Jatuh Tempo:</span>{" "}
              {formatDate(String(bill.jatuhTempo))}
            </p>
            <p>
              <span className="text-muted-foreground">Status:</span>{" "}
              <span className="font-medium">{bill.status}</span>
            </p>
            {bill.lunasPada && (
              <p>
                <span className="text-muted-foreground">Lunas Pada:</span>{" "}
                {formatDate(String(bill.lunasPada))}
              </p>
            )}
            {(bill.dihentikanPada || bill.alasanHenti) && (
              <div className="mt-3 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs">
                <p className="font-medium text-destructive">Tagihan Dihentikan / Dibatalkan</p>
                {bill.dihentikanPada && (
                  <p>Tanggal: {formatDate(String(bill.dihentikanPada))}</p>
                )}
                {bill.alasanHenti && <p>Alasan: {bill.alasanHenti}</p>}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Kartu Keluarga &amp; Langganan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Kepala Keluarga:</span>{" "}
              <span className="font-medium">{headName}</span>
            </p>
            <p>
              <span className="text-muted-foreground">No. KK:</span> {kk.noKk}
            </p>
            <p>
              <span className="text-muted-foreground">Wilayah:</span> RT {kk.rt.nomor}
            </p>
            <p>
              <span className="text-muted-foreground">Alamat:</span> {kk.alamatJalan}{" "}
              {kk.nomorRumah ? `No. ${kk.nomorRumah}` : ""}
            </p>

            <div className="mt-3 border-t pt-3">
              {bill.langganan ? (
                <div className="space-y-1">
                  <p className="font-medium">Relasi Langganan</p>
                  <p>
                    <span className="text-muted-foreground">Status:</span>{" "}
                    {bill.langganan.status}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Kategori Tarif:</span>{" "}
                    {bill.langganan.tarifIuran.namaKategori} (
                    {formatRupiah(bill.langganan.tarifIuran.nominal)})
                  </p>
                  <p>
                    <span className="text-muted-foreground">Mulai:</span>{" "}
                    {formatDate(String(bill.langganan.tanggalMulai))}
                  </p>
                  {bill.langganan.tanggalBerhenti && (
                    <p>
                      <span className="text-muted-foreground">Berhenti:</span>{" "}
                      {formatDate(String(bill.langganan.tanggalBerhenti))}{" "}
                      {bill.langganan.alasanBerhenti
                        ? `(${bill.langganan.alasanBerhenti})`
                        : ""}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Tidak terhubung ke langganan aktif.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Riwayat Pembayaran</CardTitle>
        </CardHeader>
        <CardContent>
          {bill.pembayaran.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada pembayaran untuk tagihan ini.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="py-2 pr-4 font-medium">Tanggal</th>
                    <th className="py-2 pr-4 font-medium">Metode</th>
                    <th className="py-2 pr-4 font-medium">Dialokasikan</th>
                    <th className="py-2 pr-4 font-medium">Status</th>
                    <th className="py-2 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {bill.pembayaran.map((p) => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="py-2 pr-4">{formatDate(String(p.createdAt))}</td>
                      <td className="py-2 pr-4">{p.metode}</td>
                      <td className="py-2 pr-4">{formatRupiah(p.nominalDialokasikan)}</td>
                      <td className="py-2 pr-4 font-medium">{p.status}</td>
                      <td className="py-2 text-right">
                        <Link
                          href={`/pages/modules/finance/payments/detail/${p.id}`}
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          Lihat Pembayaran
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function BillDetailPage({ params }: PageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <PageHeader
          title="Detail Tagihan"
          description="Rincian tagihan, relasi langganan, alasan pembatalan, dan riwayat pembayaran."
        />
        <Button className="w-full shrink-0 sm:w-auto">
          <Link
            href="/pages/modules/finance/bills"
            className="flex w-full items-center justify-center gap-2"
          >
            Kembali
          </Link>
        </Button>
      </div>

      <Suspense
        fallback={
          <div className="p-8 text-center text-sm text-muted-foreground">
            Memuat detail tagihan...
          </div>
        }
      >
        <BillDetailContent params={params} />
      </Suspense>
    </div>
  );
}