import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ResidentDetailContent } from "../../_components/detail/resident-detail-content";
import { ResidentDetailFallback } from "../../_components/detail/resident-detail-fallback";
import { RESIDENT_ROUTES } from "../../_constants/resident";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Detail Warga",
};

export default function ResidentDetailPage({ params }: PageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <PageHeader
          title="Detail Warga"
          description="Data pribadi warga, hubungan keluarga, wilayah, dan riwayat perubahan status."
        />
        <Button className="w-full shrink-0 sm:w-auto">
          <Link href={RESIDENT_ROUTES.list} className="flex w-full items-center justify-center gap-2">
            Kembali
          </Link>
        </Button>
      </div>

      <Suspense fallback={<ResidentDetailFallback />}>
        <ResidentDetailContent params={params} />
      </Suspense>
    </div>
  );
}
