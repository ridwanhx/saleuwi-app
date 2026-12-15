import { GradientCard } from "@/components/ui/gradient-card";
import { CheckCircle2, Receipt, Users, XCircle } from "lucide-react";
import type { DuesType } from "../../_types/dues-type";

export function DuesTypeStatsGrid({ duesTypes }: { duesTypes: DuesType[] }) {
  const activeCount = duesTypes.filter((item) => item.isAktif).length;
  const subscriptions = duesTypes.reduce((sum, item) => sum + item.jumlahLanggananAktif, 0);

  const stats = [
    {
      title: "Total Jenis Iuran",
      value: duesTypes.length,
      icon: <Receipt className="h-4 w-4" />,
      variant: "primary" as const,
    },
    {
      title: "Aktif",
      value: activeCount,
      icon: <CheckCircle2 className="h-4 w-4" />,
      variant: "success" as const,
    },
    {
      title: "Nonaktif",
      value: duesTypes.length - activeCount,
      icon: <XCircle className="h-4 w-4" />,
      variant: "info" as const,
    },
    {
      title: "Langganan Aktif",
      value: subscriptions,
      icon: <Users className="h-4 w-4" />,
      variant: "warning" as const,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <GradientCard key={stat.title} {...stat} />
      ))}
    </div>
  );
}
