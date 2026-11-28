import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { KkDetailContent } from "../../_components/detail/kk-detail-content";
import { KkDetailFallback } from "../../_components/detail/kk-detail-fallback";
import { KK_ROUTES } from "../../_constants/civil-registry";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Detail Kartu Keluarga",
};

export default function KartuKeluargaDetailPage({ params }: PageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <PageHeader
          title="Detail Kartu Keluarga"
          description="Informasi Kartu Keluarga, alamat, wilayah RT/RW, dan daftar anggota keluarga."
        />
        <Button className="w-full shrink-0 sm:w-auto">
          <Link
            href={KK_ROUTES.list}
            className="flex w-full items-center justify-center gap-2"
          >
            Kembali
          </Link>
        </Button>
      </div>

      <Suspense fallback={<KkDetailFallback />}>
        <KkDetailContent params={params} />
      </Suspense>
    </div>
  );
}
