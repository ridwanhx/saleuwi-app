import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { UserDetailContent } from "../../_components/detail/user-detail-content";
import { UserDetailFallback } from "../../_components/detail/user-detail-fallback";
import { USER_ROUTES } from "../../_constants/user";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Detail User",
};

export default function UserDetailPage({ params }: PageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <PageHeader
          title="Detail User"
          description="Informasi akun pengguna, relasi kependudukan, peran wilayah, dan ringkasan aktivitas."
        />
        <Button className="w-full shrink-0 sm:w-auto">
          <Link href={USER_ROUTES.list} className="flex w-full items-center justify-center gap-2">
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
