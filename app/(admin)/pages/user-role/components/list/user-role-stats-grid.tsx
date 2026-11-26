import { GradientCard } from "@/components/ui/gradient-card";
import { CheckCircle2, MapPin, ShieldCheck, XCircle } from "lucide-react";
import type { UserRoleItem } from "../../_types/user-role";

export function UserRoleStatsGrid({ items }: { items: UserRoleItem[] }) {
  const active = items.filter((item) => item.isAktif);

  const stats = [
    {
      title: "Total Penugasan",
      value: items.length,
      icon: <ShieldCheck className="h-4 w-4" />,
      variant: "primary" as const,
    },
    {
      title: "Role Aktif",
      value: active.length,
      icon: <CheckCircle2 className="h-4 w-4" />,
      variant: "success" as const,
    },
    {
      title: "Dicabut / Nonaktif",
      value: items.length - active.length,
      icon: <XCircle className="h-4 w-4" />,
      variant: "info" as const,
    },
    {
      title: "Scope Wilayah Aktif",
      value: active.filter((item) => item.role.levelScope !== "SELF").length,
      icon: <MapPin className="h-4 w-4" />,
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
