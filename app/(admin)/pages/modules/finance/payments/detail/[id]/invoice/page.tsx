import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaymentDetailFallback } from "../../../_components/detail/payment-detail-fallback";
import { PaymentInvoiceView } from "../../../_components/detail/payment-invoice-view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Kuitansi Pembayaran",
};

async function PaymentInvoiceContent({ params }: PageProps) {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "pembayaran:read")) {
    return (
      <ForbiddenState
        title="Akses Kuitansi Ditolak"
        description="Halaman ini hanya dapat diakses oleh pengurus keuangan dan warga terdaftar."
      />
    );
  }

  const { id } = await params;
  return <PaymentInvoiceView id={id} />;
}

export default function PaymentInvoicePage({ params }: PageProps) {
  return (
    <Suspense fallback={<PaymentDetailFallback />}>
      <PaymentInvoiceContent params={params} />
    </Suspense>
  );
}