import { GradientCard } from "@/components/ui/gradient-card";
import { CheckCircle2, Home, PauseCircle, Users } from "lucide-react";
import type { ResidentKkGroup } from "../../_types/resident";

type ResidentStatsGridProps = {
  groups: ResidentKkGroup[];
  total: number;
  loading: boolean;
};

export function ResidentStatsGrid({ groups, total, loading }: ResidentStatsGridProps) {
  const activeKkCount = groups.filter((g) => g.statusKk === "AKTIF").length;
  const inactiveKkCount = groups.filter((g) => g.statusKk === "NONAKTIF").length;
  const totalMembers = groups.reduce((sum, g) => sum + g.jumlahAnggota, 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <GradientCard
        title="Total Kartu Keluarga"
        value={loading ? "..." : total}
        variant="primary"
        icon={<Home className="h-4 w-4" />}
      />
      <GradientCard
        title="KK Aktif"
        value={loading ? "..." : activeKkCount}
        variant="success"
        icon={<CheckCircle2 className="h-4 w-4" />}
      />
      <GradientCard
        title="KK Nonaktif"
        value={loading ? "..." : inactiveKkCount}
        variant="warning"
        icon={<PauseCircle className="h-4 w-4" />}
      />
      <GradientCard
        title="Anggota Keluarga"
        value={loading ? "..." : totalMembers}
        variant="info"
        icon={<Users className="h-4 w-4" />}
      />
    </div>
  );
}