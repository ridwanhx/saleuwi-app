import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RefreshCcw } from "lucide-react";

type AuditLogListHeaderProps = {
  loading: boolean;
  onRefresh: () => void;
};

export function AuditLogListHeader({ loading, onRefresh }: AuditLogListHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <PageHeader
        title="Log Aktivitas"
        description="Jejak perubahan data dan aktivitas sensitif pada wilayah yang Anda kelola."
      />

      <Button variant="outline" onClick={onRefresh} disabled={loading}>
        <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
        Refresh
      </Button>
    </div>
  );
}
