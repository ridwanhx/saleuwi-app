import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Plus, RefreshCcw } from "lucide-react";

type DuesTypeListHeaderProps = {
  loading: boolean;
  canCreate?: boolean;
  onRefresh: () => void;
  onCreate: () => void;
};

export function DuesTypeListHeader({
  loading,
  canCreate = false,
  onRefresh,
  onCreate,
}: DuesTypeListHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <PageHeader
        title="Jenis & Tarif Iuran"
        description="Kelola master jenis iuran beserta tarif per kategori untuk setiap RT."
      />

      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={onRefresh} disabled={loading}>
          <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
          Refresh
        </Button>
        {canCreate && (
          <Button onClick={onCreate}>
            <Plus className="h-4 w-4" />
            Tambah Jenis Iuran
          </Button>
        )}
      </div>
    </div>
  );
}
