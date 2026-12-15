import { GradientCard } from "@/components/ui/gradient-card";
import { BadgeCheck, Layers, Users } from "lucide-react";
import type { Tariff } from "../../_types/dues-type";
import { getActiveTariffs } from "../../_utils/dues-type-formatters";

type DuesTypeDetailStatsProps = {
  subscriptions: number;
  tariffs: Tariff[];
};

export function DuesTypeDetailStats({ subscriptions, tariffs }: DuesTypeDetailStatsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <GradientCard
        title="Langganan Aktif"
        value={String(subscriptions)}
        variant="primary"
        icon={<Users className="h-4 w-4" />}
      />
      <GradientCard
        title="Tarif Berlaku"
        value={String(getActiveTariffs(tariffs).length)}
        variant="success"
        icon={<BadgeCheck className="h-4 w-4" />}
      />
      <GradientCard
        title="Total Tarif"
        value={String(tariffs.length)}
        variant="sunset"
        icon={<Layers className="h-4 w-4" />}
      />
    </div>
  );
}
