import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { UserRoleDetailContent } from "../../components/detail/user-role-detail-content";
import { UserRoleDetailFallback } from "../../components/detail/user-role-detail-fallback";
import { USER_ROLE_ROUTES } from "../../_constants/user-role";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Detail Penugasan Role",
};

export default function UserRoleDetailPage({ params }: PageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <PageHeader
          title="Detail Penugasan Role"
          description="Informasi hak akses, cakupan wilayah RW/RT, masa berlaku, dan riwayat penugasan user."
        />
        <Button className="w-full shrink-0 sm:w-auto">
          <Link href={USER_ROLE_ROUTES.list} className="flex w-full items-center justify-center gap-2">
            Kembali
          </Link>
        </Button>
      </div>

      <Suspense fallback={<UserRoleDetailFallback />}>
        <UserRoleDetailContent params={params} />
      </Suspense>
    </div>
  );
}
