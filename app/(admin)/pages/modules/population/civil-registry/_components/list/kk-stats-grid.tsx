import { GradientCard } from "@/components/ui/gradient-card";
import { CheckCircle2, Users, XCircle } from "lucide-react";

type KkStatsGridProps = { total: number; aktif: number; nonaktif: number };

export function KkStatsGrid({ total, aktif, nonaktif }: KkStatsGridProps) {
  const stats = [
    {
      title: "Total KK",
      value: total,
      icon: <Users className="h-4 w-4" />,
      variant: "primary" as const,
    },
    {
      title: "Aktif",
      value: aktif,
      icon: <CheckCircle2 className="h-4 w-4" />,
      variant: "success" as const,
    },
    {
      title: "Nonaktif",
      value: nonaktif,
      icon: <XCircle className="h-4 w-4" />,
      variant: "info" as const,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map((stat) => (
        <GradientCard key={stat.title} {...stat} />
      ))}
    </div>
  );
}
