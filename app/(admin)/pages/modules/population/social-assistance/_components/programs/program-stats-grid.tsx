import { GradientCard } from "@/components/ui/gradient-card";
import { CheckCircle2, Landmark, XCircle } from "lucide-react";
import type { Program } from "../../_types/social-assistance";

export function ProgramStatsGrid({ programs }: { programs: Program[] }) {
  const active = programs.filter((p) => p.isAktif).length;

  const stats = [
    {
      title: "Total Program",
      value: programs.length,
      icon: <Landmark className="h-4 w-4" />,
      variant: "primary" as const,
    },
    {
      title: "Aktif",
      value: active,
      icon: <CheckCircle2 className="h-4 w-4" />,
      variant: "success" as const,
    },
    {
      title: "Nonaktif",
      value: programs.length - active,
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
