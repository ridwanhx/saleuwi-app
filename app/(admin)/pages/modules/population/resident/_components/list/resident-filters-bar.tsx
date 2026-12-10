import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { RefreshCcw, Search } from "lucide-react";
import { STATUS_FILTER_OPTIONS } from "../../_constants/resident";
import type { KkStatusFilterId, StatusFilterId } from "../../_types/resident";

type ResidentFiltersBarProps = {
  query: string;
  statusFilter: StatusFilterId;
  kkStatusFilter: KkStatusFilterId;
  hasActiveFilter: boolean;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: StatusFilterId) => void;
  onKkStatusChange: (value: KkStatusFilterId) => void;
  onResetFilters: () => void;
};

export function ResidentFiltersBar({
  query,
  statusFilter,
  kkStatusFilter,
  hasActiveFilter,
  onQueryChange,
  onStatusChange,
  onKkStatusChange,
  onResetFilters,
}: ResidentFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
        <div className="md:w-80">
          <Input
            icon={<Search className="h-4 w-4" />}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Cari nama, NIK (16 digit), no. KK..."
          />
        </div>

        <Select
          aria-label="Filter status KK"
          value={kkStatusFilter}
          onChange={(e) => onKkStatusChange(e.target.value as KkStatusFilterId)}
        >
          <option value="ALL">Semua status KK</option>
          <option value="AKTIF">KK Aktif</option>
          <option value="NONAKTIF">KK Nonaktif</option>
        </Select>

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