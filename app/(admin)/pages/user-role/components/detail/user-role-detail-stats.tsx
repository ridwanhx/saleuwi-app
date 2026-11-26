import { GradientCard } from "@/components/ui/gradient-card";
import { CheckCircle2, ShieldCheck, XCircle } from "lucide-react";

export function UserRoleDetailStats({ total, active }: { total: number; active: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <GradientCard
        title="Total Riwayat Role"
        value={String(total)}
        variant="primary"
        icon={<ShieldCheck className="h-4 w-4" />}
      />
      <GradientCard
        title="Role Aktif"
        value={String(active)}
        variant="success"
        icon={<CheckCircle2 className="h-4 w-4" />}
      />
      <GradientCard
        title="Dicabut / Nonaktif"
        value={String(total - active)}
        variant="info"
        icon={<XCircle className="h-4 w-4" />}
      />
    </div>
  );
}
