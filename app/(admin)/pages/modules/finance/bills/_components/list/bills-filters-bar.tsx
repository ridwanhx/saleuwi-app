import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { RefreshCcw } from "lucide-react";
import type { DuesTypeOption } from "../../_types/bills";
import { formatDuesTypeLabel } from "../../_utils/bills-formatters";

type BillsFiltersBarProps = {
  status: string;
  statusOptions: readonly { id: string; label: string }[];
  /** Isi hanya untuk tab Tagihan; tab Langganan tidak punya filter periode. */
  periode?: string;
  jenisIuranId: string;
  duesTypes: DuesTypeOption[];
  hasActiveFilter: boolean;
  onStatusChange: (value: string) => void;
  onPeriodeChange?: (value: string) => void;
  onJenisIuranChange: (value: string) => void;
  onResetFilters: () => void;
};

export function BillsFiltersBar({
  status,
  statusOptions,
  periode,
  jenisIuranId,
  duesTypes,
  hasActiveFilter,
  onStatusChange,
  onPeriodeChange,
  onJenisIuranChange,
  onResetFilters,
}: BillsFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
        {onPeriodeChange && (
          <div className="md:w-48">
            <Input
              type="month"
              aria-label="Filter periode"
              value={periode ?? ""}
              onChange={(e) => onPeriodeChange(e.target.value)}
            />
          </div>
        )}

        <Select
          aria-label="Filter jenis iuran"
          value={jenisIuranId}
          onChange={(e) => onJenisIuranChange(e.target.value)}
        >
          <option value="">Semua jenis iuran</option>
          {duesTypes.map((d) => (
            <option key={d.id} value={d.id}>
              {formatDuesTypeLabel(d)}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          {statusOptions.map((option) => (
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
