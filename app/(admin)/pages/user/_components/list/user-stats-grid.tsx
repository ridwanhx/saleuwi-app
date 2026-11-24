import { GradientCard } from "@/components/ui/gradient-card";
import { CheckCircle2, Lock, Users, XCircle } from "lucide-react";
import type { User, UserStatus } from "../../_types/user";
import { normalizeUserStatus } from "../../_utils/user-formatters";

export function UserStatsGrid({ users }: { users: User[] }) {
  const count = (status: UserStatus) =>
    users.filter((u) => normalizeUserStatus(u.status) === status).length;

  const stats = [
    {
      title: "Total User",
      value: users.length,
      icon: <Users className="h-4 w-4" />,
      variant: "primary" as const,
    },
    {
      title: "Aktif",
      value: count("AKTIF"),
      icon: <CheckCircle2 className="h-4 w-4" />,
      variant: "success" as const,
    },
    {
      title: "Nonaktif",
      value: count("NONAKTIF"),
      icon: <XCircle className="h-4 w-4" />,
      variant: "info" as const,
    },
    {
      title: "Terkunci",
      value: count("TERKUNCI"),
      icon: <Lock className="h-4 w-4" />,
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
