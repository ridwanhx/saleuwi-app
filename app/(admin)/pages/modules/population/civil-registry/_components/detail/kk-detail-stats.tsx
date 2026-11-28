import { GradientCard } from "@/components/ui/gradient-card";
import { UserCheck, UserX, Users } from "lucide-react";
import type { KkDetailView } from "../../_utils/kk-detail-mapper";

export function KkDetailStats({ stats }: { stats: KkDetailView["stats"] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <GradientCard
        title="Total Anggota"
        value={String(stats.total)}
        variant="primary"
        icon={<Users className="h-4 w-4" />}
      />
      <GradientCard
        title="Anggota Aktif"
        value={String(stats.aktif)}
        variant="success"
        icon={<UserCheck className="h-4 w-4" />}
      />
      <GradientCard
        title="Pindah / Meninggal"
        value={String(stats.tidakAktif)}
        variant="sunset"
        icon={<UserX className="h-4 w-4" />}
      />
    </div>
  );
}
