import { GradientCard } from "@/components/ui/gradient-card";
import type { ReactNode } from "react";

type Stat = {
  title: string;
  value: number;
  icon: ReactNode;
  variant: "primary" | "success" | "info" | "warning";
};

export function SubscriptionsStatsGrid({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map((stat) => (
        <GradientCard key={stat.title} {...stat} />
      ))}
    </div>
  );
}
