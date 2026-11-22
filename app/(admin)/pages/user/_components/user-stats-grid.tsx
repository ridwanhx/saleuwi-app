"use client";

import { GradientCard } from "@/components/ui/gradient-card";
import { CheckCircle2, Lock, Users, XCircle } from "lucide-react";
import { useMemo } from "react";
import type { User } from "../_types/user";
import { normalizeUserStatus } from "../_utils/user-formatters";

type UserStatsGridProps = {
  users: User[];
};

export function UserStatsGrid({ users }: UserStatsGridProps) {
  const stats = useMemo(() => {
    const total = users.length;
    const aktif = users.filter((u) => normalizeUserStatus(u.status) === "AKTIF").length;
    const nonaktif = users.filter((u) => normalizeUserStatus(u.status) === "NONAKTIF").length;
    const terkunci = users.filter((u) => normalizeUserStatus(u.status) === "TERKUNCI").length;

    return [
      {
        title: "Total User",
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
      {
        title: "Terkunci",
        value: terkunci,
        icon: <Lock className="h-4 w-4" />,
        variant: "warning" as const,
      },
    ];
  }, [users]);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <GradientCard key={stat.title} {...stat} />
      ))}
    </div>
  );
}