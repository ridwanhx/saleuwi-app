import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Plus, RefreshCcw } from "lucide-react";

type BillsToolbarProps = {
  loading: boolean;
  action?: { label: string; onClick: () => void };
  onRefresh: () => void;
};

export function BillsToolbar({ loading, action, onRefresh }: BillsToolbarProps) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button variant="outline" onClick={onRefresh} disabled={loading}>
        <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
        Refresh
      </Button>
      {action && (
        <Button onClick={action.onClick}>
          <Plus className="h-4 w-4" />
          {action.label}
        </Button>
      )}
    </div>
  );
}
