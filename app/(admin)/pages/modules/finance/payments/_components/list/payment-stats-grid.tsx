import { GradientCard } from "@/components/ui/gradient-card";
import { CheckCircle2, Clock, Wallet, XCircle } from "lucide-react";
import type { StatusFilterId } from "../../_types/payment";

export function PaymentStatsGrid({ counts }: { counts: Partial<Record<StatusFilterId, number>> }) {
  const stats = [
    {
      title: "Total Pembayaran",
      value: counts.ALL ?? 0,
      icon: <Wallet className="h-4 w-4" />,
      variant: "primary" as const,
    },
    {
      title: "Menunggu",
      value: counts.PENDING ?? 0,
      icon: <Clock className="h-4 w-4" />,
      variant: "warning" as const,
    },
    {
      title: "Berhasil",
      value: counts.BERHASIL ?? 0,
      icon: <CheckCircle2 className="h-4 w-4" />,
      variant: "success" as const,
    },
    {
      title: "Gagal",
      value: counts.GAGAL ?? 0,
      icon: <XCircle className="h-4 w-4" />,
      variant: "info" as const,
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
