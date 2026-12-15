import { ForbiddenState } from "@/components/auth/forbidden-state";
import { hasPermission, requirePermission } from "@/lib/authorize";
import { getSessionUser } from "@/lib/session";
import { retrieveJenisIuranById } from "@/services/finance/dues-type/retrieve-dues-type-by-id";
import { notFound } from "next/navigation";
import type { Tariff } from "../../_types/dues-type";
import type { DuesTypeDetail } from "../../_types/dues-type-detail";
import { DuesTypeDetailStats } from "./dues-type-detail-stats";
import { DuesTypeInfoCard } from "./dues-type-info-card";
import { DuesTypeTariffSection } from "./dues-type-tariff-section";

const NOT_FOUND_ERRORS = ["DUES_TYPE_NOT_FOUND", "DUES_TYPE_ID_REQUIRED"];

export async function DuesTypeDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const user = await getSessionUser();
  if (!hasPermission(user, "iuran:read")) {
    return (
      <ForbiddenState
        title="Akses Jenis & Tarif Iuran Ditolak"
        description="Halaman ini hanya dapat diakses oleh pengurus yang berwenang mengelola iuran."
      />
    );
  }

  let detail: DuesTypeDetail;
  try {
    detail = await retrieveJenisIuranById(id);
  } catch (error) {
    if (error instanceof Error && NOT_FOUND_ERRORS.includes(error.message)) notFound();
    throw error;
  }

  // Service dipanggil langsung (tanpa route API), jadi scope RT/RW dicek di sini seperti di route.
  try {
    await requirePermission("iuran:read", { rtId: detail.rtId, rwId: detail.rt.rwId });
  } catch (error) {
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return (
        <ForbiddenState
          title="Akses Jenis Iuran Ditolak"
          description="Jenis iuran ini berada di luar wilayah yang Anda kelola."
        />
      );
    }
    throw error;
  }

  // Date -> string agar aman diteruskan ke client component.
  const tariffs: Tariff[] = detail.tarifIuran.map((tariff) => ({
    ...tariff,
    berlakuMulai: tariff.berlakuMulai.toISOString(),
    berlakuSampai: tariff.berlakuSampai?.toISOString() ?? null,
  }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <DuesTypeInfoCard detail={detail} />

      <div className="min-w-0 space-y-6 lg:col-span-2">
        <DuesTypeDetailStats subscriptions={detail.jumlahLanggananAktif} tariffs={tariffs} />
        <DuesTypeTariffSection
          duesTypeId={detail.id}
          tariffs={tariffs}
          canManage={hasPermission(user, "iuran:manage")}
        />
      </div>
    </div>
  );
}
