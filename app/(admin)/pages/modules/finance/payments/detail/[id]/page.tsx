import { PageHeader } from "@/components/layout/page-header";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { Button } from "@/components/ui/button";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaymentDetailFallback } from "../../_components/detail/payment-detail-fallback";
import { PaymentDetailView } from "../../_components/detail/payment-detail-view";
import { PAYMENT_ROUTES } from "../../_constants/payment";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Detail Pembayaran",
};

async function PaymentDetailContent({ params }: PageProps) {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "pembayaran:read")) {
    return (
      <ForbiddenState
        title="Akses Detail Pembayaran Ditolak"
        description="Halaman ini hanya dapat diakses oleh pengurus keuangan dan warga terdaftar."
      />
    );
  }

  const { id } = await params;
  return <PaymentDetailView id={id} canVerify={hasPermission(user, "pembayaran:verify")} />;
}

export default function PaymentDetailPage({ params }: PageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <PageHeader
          title="Detail Pembayaran"
          description="Informasi keluarga, rincian tagihan, metode pembayaran, dan status verifikasi."
        />
        <Button className="w-full shrink-0 sm:w-auto">
          <Link href={PAYMENT_ROUTES.list} className="flex w-full items-center justify-center gap-2">
            Kembali
          </Link>
        </Button>
      </div>

      <Suspense fallback={<PaymentDetailFallback />}>
        <PaymentDetailContent params={params} />
      </Suspense>
    </div>
  );
}
