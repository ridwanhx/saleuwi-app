import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { CashBookView } from "./_components/list/cash-book-view";

export const metadata: Metadata = {
  title: "Buku Kas",
};

/** RT yang boleh dipilih. Hanya untuk dropdown; otorisasi tetap dicek di API. */
async function getRtOptions(userId: string, kkId?: string | null, wargaOnly = false) {
  let where = {};
  if (wargaOnly) {
    where = { kartuKeluarga: { some: { id: kkId ?? "00000000-0000-0000-0000-000000000000" } } };
  } else {
    const roles = await prisma.userRole.findMany({
      where: { userId, isAktif: true },
      select: { rtId: true, rwId: true },
    });
    const isGlobal = roles.some((r) => !r.rtId && !r.rwId);
    if (!isGlobal) {
      where = {
        OR: [
          { id: { in: roles.flatMap((r) => r.rtId ?? []) } },
          // Role tingkat RW (tanpa rtId) mencakup semua RT di bawahnya.
          { rwId: { in: roles.flatMap((r) => (!r.rtId && r.rwId) || []) } },
        ],
      };
    }
  }

  const rts = await prisma.rt.findMany({
    where,
    orderBy: [{ rwId: "asc" }, { nomor: "asc" }],
    select: { id: true, nomor: true, nama: true, rw: { select: { nama: true } } },
  });
  return rts.map((rt) => ({
    id: rt.id,
    label: `RT ${rt.nomor}${rt.nama ? ` - ${rt.nama}` : ""} (${rt.rw.nama})`,
  }));
}

async function CashBookContent() {
  await connection();
  const user = await getSessionUser();

  if (!user || !hasPermission(user, "kas:read")) {
    return (
      <ForbiddenState
        title="Akses Buku Kas Ditolak"
        description="Anda tidak memiliki izin untuk melihat buku kas."
      />
    );
  }

  const wargaOnly = user.roles.length > 0 && user.roles.every((r) => r.kode === "WARGA");
  const rtOptions = await getRtOptions(user.id, user.kkId, wargaOnly);

  return <CashBookView rtOptions={rtOptions} canManage={hasPermission(user, "kas:manage")} />;
}

export default function CashBookPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
          <div className="h-96 animate-pulse rounded-xl border border-border bg-card" />
        </div>
      }
    >
      <CashBookContent />
    </Suspense>
  );
}
