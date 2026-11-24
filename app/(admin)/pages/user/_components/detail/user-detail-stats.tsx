import { GradientCard } from "@/components/ui/gradient-card";
import { ClipboardList, FileUp, ShieldCheck } from "lucide-react";
import { USER_DETAIL_PLACEHOLDER as PLACEHOLDER } from "../../_constants/user-detail-placeholder";

// Nilai `change` & statistik berkas/aktivitas masih dummy (lihat placeholder).
export function UserDetailStats({ activeRoles }: { activeRoles: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <GradientCard
        title="Peran Aktif"
        value={String(activeRoles)}
        change={8}
        variant="primary"
        icon={<ShieldCheck className="h-4 w-4" />}
      />
      <GradientCard
        title="Berkas Diunggah"
        value={String(PLACEHOLDER.stats.uploadedFiles)}
        change={12.5}
        variant="success"
        icon={<FileUp className="h-4 w-4" />}
      />
      <GradientCard
        title="Catatan Tercatat"
        value={String(PLACEHOLDER.stats.recordedActivities)}
        change={4.2}
        variant="sunset"
        icon={<ClipboardList className="h-4 w-4" />}
      />
    </div>
  );
}
