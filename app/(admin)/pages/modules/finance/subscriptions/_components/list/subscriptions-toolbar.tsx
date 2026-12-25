import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Plus, RefreshCcw } from "lucide-react";

type SubscriptionsToolbarProps = {
  loading: boolean;
  action?: { label: string; onClick: () => void };
  onRefresh: () => void;
};

export function SubscriptionsToolbar({ loading, action, onRefresh }: SubscriptionsToolbarProps) {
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
