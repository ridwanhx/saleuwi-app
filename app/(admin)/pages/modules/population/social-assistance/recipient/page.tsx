import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { RecipientListView } from "./_components/recipients/recipient-list-view";
import { PageFallback } from "./_components/shared/page-fallback";

export const metadata: Metadata = {
  title: "Penerima Bansos",
};

async function RecipientListContent() {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "bansos:read")) {
    return (
      <ForbiddenState
        title="Akses Data Bansos Ditolak"
        description="Anda tidak memiliki izin untuk melihat data bantuan sosial."
      />
    );
  }

  return <RecipientListView canManage={hasPermission(user, "bansos:manage")} />;
}

export default function RecipientListPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <RecipientListContent />
    </Suspense>
  );
}
