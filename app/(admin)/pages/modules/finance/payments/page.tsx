import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { PaymentListView } from "./_components/list/payment-list-view";

export const metadata: Metadata = {
  title: "Pembayaran Warga",
};

async function PaymentListContent() {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "pembayaran:read")) {
    return (
      <ForbiddenState
        title="Akses Pembayaran Warga Ditolak"
        description="Halaman ini hanya dapat diakses oleh pengurus keuangan dan warga terdaftar."
      />
    );
  }

  return (
    <PaymentListView
      canCreate={hasPermission(user, "pembayaran:create")}
      canVerify={hasPermission(user, "pembayaran:verify")}
    />
  );
}

export default function PaymentListPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-96 animate-pulse rounded-xl border border-border bg-card" />
        </div>
      }
    >
      <PaymentListContent />
    </Suspense>
  );
}
