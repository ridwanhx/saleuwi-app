import { Button } from "@/components/ui/button";
import { Ban } from "lucide-react";

type KkBatchBarProps = {
  selectedCount: number;
  onBatchDeactivate: () => void;
};

export function KkBatchBar({ selectedCount, onBatchDeactivate }: KkBatchBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="flex items-center justify-between gap-3 border-b border-border bg-primary/5 px-5 py-3 text-sm animate-fade-in">
      <span>
        <strong>{selectedCount}</strong> KK dipilih
      </span>
      <Button size="sm" variant="destructive" onClick={onBatchDeactivate}>
        <Ban className="h-4 w-4" />
        Nonaktifkan terpilih
      </Button>
    </div>
  );
}
