"use client";

import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

type UserBatchBarProps = {
  selectedCount: number;
  onBatchDelete: () => void;
};

export function UserBatchBar({ selectedCount, onBatchDelete }: UserBatchBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="flex items-center justify-between gap-3 border-b border-border bg-primary/5 px-5 py-3 text-sm animate-fade-in">
      <span>
        <strong>{selectedCount}</strong> user dipilih
      </span>
      <Button size="sm" variant="destructive" onClick={onBatchDelete}>
        <Trash2 className="h-4 w-4" />
        Hapus terpilih
      </Button>
    </div>
  );
}