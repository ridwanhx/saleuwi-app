import { retrieveWargaById } from "@/services/resident/retrieve-warga-by-id";
import { notFound } from "next/navigation";
import type { ResidentDetail } from "../../_types/resident-detail";
import { mapResidentDetail } from "../../_utils/resident-detail-mapper";
import { ResidentHistoryTable } from "./resident-history-table";
import { ResidentInfoCard } from "./resident-info-card";
import { ResidentProfileCard } from "./resident-profile-card";

export async function ResidentDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let resident: ResidentDetail;
  try {
    resident = await retrieveWargaById(id);
  } catch (error) {
    if (error instanceof Error && error.message === "WARGA_NOT_FOUND") notFound();
    throw error;
  }

  const detail = mapResidentDetail(resident);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <ResidentProfileCard detail={detail} />

      <div className="min-w-0 space-y-6 lg:col-span-2">
        <ResidentInfoCard rows={detail.personal} />
        <ResidentHistoryTable rows={detail.history} />
      </div>
    </div>
  );
}
