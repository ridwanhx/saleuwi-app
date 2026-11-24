"use client";

interface UserRoleBatchBarProps {
  selectedCount: number;
  submitting?: boolean;
  onClearSelection: () => void;
  onBatchRevoke?: () => void;
}

export function UserRoleBatchBar({
  selectedCount,
  submitting = false,
  onClearSelection,
  onBatchRevoke,
}: UserRoleBatchBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-neutral-50 px-4 py-2.5 text-sm">
      <span className="font-medium">{selectedCount} penugasan role dipilih</span>

      <div className="flex items-center gap-2">
        {onBatchRevoke && (
          <button
            type="button"
            disabled={submitting}
            onClick={onBatchRevoke}
            className="rounded border border-red-300 bg-white px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            Cabut Terpilih
          </button>
        )}
        <button
          type="button"
          disabled={submitting}
          onClick={onClearSelection}
          className="rounded border bg-white px-3 py-1 text-xs font-medium hover:bg-neutral-100 disabled:opacity-50"
        >
          Batal Pilih
        </button>
      </div>
    </div>
  );
}