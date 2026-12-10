import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { ProgramListView } from "../_components/programs/program-list-view";
import { PageFallback } from "../_components/shared/page-fallback";

export const metadata: Metadata = {
  title: "Program Bansos",
};

async function ProgramListContent() {
  await connection();
  const user = await getSessionUser();

  if (!hasPermission(user, "bansos:read")) {
    return (
      <ForbiddenState
        title="Akses Program Bansos Ditolak"
        description="Anda tidak memiliki izin untuk melihat data bantuan sosial."
      />
    );
  }

  return <ProgramListView canManage={hasPermission(user, "bansos:manage")} />;
}

export default function ProgramListPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ProgramListContent />
    </Suspense>
  );
}
