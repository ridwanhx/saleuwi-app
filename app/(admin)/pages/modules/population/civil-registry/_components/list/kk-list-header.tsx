import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Plus, RefreshCcw } from "lucide-react";

type KkListHeaderProps = {
  loading: boolean;
  canManage?: boolean;
  onRefresh: () => void;
  onCreate?: () => void;
};

export function KkListHeader({
  loading,
  canManage = false,
  onRefresh,
  onCreate,
}: KkListHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <PageHeader
        title="Manajemen Kartu Keluarga"
        description="Kelola data Kartu Keluarga, alamat, dan wilayah RT/RW warga."
      />

      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={onRefresh} disabled={loading}>
          <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
          Refresh
        </Button>
        {canManage && onCreate && (
          <Button onClick={onCreate}>
            <Plus className="h-4 w-4" />
            Create KK
          </Button>
        )}
      </div>
    </div>
  );
}