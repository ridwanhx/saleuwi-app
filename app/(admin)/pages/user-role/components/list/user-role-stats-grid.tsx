import { GradientCard } from "@/components/ui/gradient-card";
import { CheckCircle2, MapPin, ShieldCheck, XCircle } from "lucide-react";
import type { UserRoleItem } from "../../_types/user-role";

interface UserRoleStatsGridProps {
  items: UserRoleItem[];
}

/** Menampilkan ringkasan statistik penugasan role dan cakupan wilayah. */
export function UserRoleStatsGrid({ items }: UserRoleStatsGridProps) {
  const total = items.length;
  const activeCount = items.filter((item) => item.isAktif).length;
  const inactiveCount = total - activeCount;
  const wilayahCount = items.filter(
    (item) => item.isAktif && item.role.levelScope !== "SELF",
  ).length;

  const stats = [
    {
      title: "Total Penugasan",
      value: total,
      icon: <ShieldCheck className="h-4 w-4" />,
      variant: "primary" as const,
    },
    {
      title: "Role Aktif",
      value: activeCount,
      icon: <CheckCircle2 className="h-4 w-4" />,
      variant: "success" as const,
    },
    {
      title: "Dicabut / Nonaktif",
      value: inactiveCount,
      icon: <XCircle className="h-4 w-4" />,
      variant: "info" as const,
    },
    {
      title: "Scope Wilayah Aktif",
      value: wilayahCount,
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