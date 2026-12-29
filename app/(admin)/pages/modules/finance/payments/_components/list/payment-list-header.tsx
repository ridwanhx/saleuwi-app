import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Plus, RefreshCcw } from "lucide-react";

type PaymentListHeaderProps = {
  loading: boolean;
  canCreate?: boolean;
  onRefresh: () => void;
  onCreate: () => void;
};

export function PaymentListHeader({
  loading,
  canCreate,
  onRefresh,
  onCreate
}: PaymentListHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <PageHeader
        title="Pembayaran Warga"
        description="Pantau pembayaran iuran via QRIS dan transfer manual, serta verifikasi bukti bayar."
      />

      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={onRefresh} disabled={loading}>
          <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
          Refresh
        </Button>
        {canCreate && (
          <Button onClick={onCreate}>
            <Plus className="h-4 w-4" />
            Bayar Iuran
          </Button>
        )}
      </div>
    </div>
  );
}
