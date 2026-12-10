import { GradientCard } from "@/components/ui/gradient-card";
import { CheckCircle2, Clock, HandHeart, Layers } from "lucide-react";
import type { Recipient } from "../../_types/social-assistance";

type RecipientSummaryCardsProps = {
  items: Recipient[];
  totalItems: number;
  activeProgramsCount: number;
  loading: boolean;
};

export function RecipientSummaryCards({
  items,
  totalItems,
  activeProgramsCount,
  loading,
}: RecipientSummaryCardsProps) {
  const activeCount = items.filter((item) => item.status === "AKTIF").length;
  const pendingCount = items.filter(
    (item) => item.status === "USULAN" || item.status === "TERVERIFIKASI"
  ).length;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <GradientCard
        title="Total Penerima"
        value={loading ? "..." : totalItems}
        variant="primary"
        icon={<HandHeart className="h-4 w-4" />}
      />
      <GradientCard
        title="Penerima Aktif"
        value={loading ? "..." : activeCount}
        variant="success"
        icon={<CheckCircle2 className="h-4 w-4" />}
      />
      <GradientCard
        title="Usulan & Terverifikasi"
        value={loading ? "..." : pendingCount}
        variant="warning"
        icon={<Clock className="h-4 w-4" />}
      />
      <GradientCard
        title="Program Aktif"
        value={activeProgramsCount}
        variant="info"
        icon={<Layers className="h-4 w-4" />}
      />
    </div>
  );
}