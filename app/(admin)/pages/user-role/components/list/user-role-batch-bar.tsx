import { Button } from "@/components/ui/button";
import { Ban } from "lucide-react";

type UserRoleBatchBarProps = {
  selectedCount: number;
  onBatchRevoke?: () => void;
};

export function UserRoleBatchBar({ selectedCount, onBatchRevoke }: UserRoleBatchBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="flex items-center justify-between gap-3 border-b border-border bg-primary/5 px-5 py-3 text-sm animate-fade-in">
      <span>
        <strong>{selectedCount}</strong> penugasan dipilih
      </span>
      {onBatchRevoke && (
        <Button size="sm" variant="destructive" onClick={onBatchRevoke}>
          <Ban className="h-4 w-4" />
          Cabut terpilih
        </Button>
      )}
    </div>
  );
}
