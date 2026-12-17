import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { RefreshCcw } from "lucide-react";
import { STATUS_FILTER_OPTIONS } from "../../_constants/payment";
import type { StatusFilterId } from "../../_types/payment";

type PaymentFiltersBarProps = {
  statusFilter: StatusFilterId;
  hasActiveFilter: boolean;
  onStatusChange: (value: StatusFilterId) => void;
  onResetFilters: () => void;
};

export function PaymentFiltersBar({
  statusFilter,
  hasActiveFilter,
  onStatusChange,
  onResetFilters,
}: PaymentFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as StatusFilterId)}
        >
          {STATUS_FILTER_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      {hasActiveFilter && (
        <Button
          size="sm"
          variant="ghost"
          onClick={onResetFilters}
          className="justify-start lg:justify-center"
        >
          <RefreshCcw className="h-4 w-4" />
          Reset filter
        </Button>
      )}
    </div>
  );
}
