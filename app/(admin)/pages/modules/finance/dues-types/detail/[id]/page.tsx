import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DuesTypeDetailContent } from "../../_components/detail/dues-type-detail-content";
import { DuesTypeDetailFallback } from "../../_components/detail/dues-type-detail-fallback";
import { DUES_TYPE_ROUTES } from "../../_constants/dues-type";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Detail Jenis Iuran",
};

export default function DuesTypeDetailPage({ params }: PageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <PageHeader
          title="Detail Jenis Iuran"
          description="Informasi jenis iuran beserta riwayat tarif per kategori."
        />
        <Button className="w-full shrink-0 sm:w-auto">
          <Link href={DUES_TYPE_ROUTES.list} className="flex w-full items-center justify-center gap-2">
            Kembali
          </Link>
        </Button>
      </div>

      <Suspense fallback={<DuesTypeDetailFallback />}>
        <DuesTypeDetailContent params={params} />
      </Suspense>
    </div>
  );
}
