import { retrieveKartuKeluargaById } from "@/services/civil-registry/retrieve-civil-registry-by-id";
import { notFound } from "next/navigation";
import type { KartuKeluargaDetail } from "../../_types/civil-registry";
import { mapKkDetail } from "../../_utils/kk-detail-mapper";
import { KkDetailStats } from "./kk-detail-stats";
import { KkMemberTable } from "./kk-member-table";
import { KkProfileCard } from "./kk-profile-card";

export async function KkDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let kk: KartuKeluargaDetail;
  try {
    kk = await retrieveKartuKeluargaById(id);
  } catch (error) {
    if (error instanceof Error && error.message === "KK_NOT_FOUND") notFound();
    throw error;
  }

  const detail = mapKkDetail(kk);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <KkProfileCard detail={detail} />

      <div className="min-w-0 space-y-6 lg:col-span-2">
        <KkDetailStats stats={detail.stats} />
        <KkMemberTable rows={detail.members} />
      </div>
    </div>
  );
}
