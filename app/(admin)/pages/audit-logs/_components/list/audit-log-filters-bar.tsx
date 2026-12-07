import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCcw, Search } from "lucide-react";
import type { AuditLogFilters } from "../../_types/audit-log";

type AuditLogFiltersBarProps = {
  filters: AuditLogFilters;
  hasActiveFilter: boolean;
  onFilterChange: (key: keyof AuditLogFilters, value: string) => void;
  onResetFilters: () => void;
};

export function AuditLogFiltersBar({
  filters,
  hasActiveFilter,
  onFilterChange,
  onResetFilters,
}: AuditLogFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
        <div className="md:w-72">
          <Input
            icon={<Search className="h-4 w-4" />}
            value={filters.search}
            onChange={(e) => onFilterChange("search", e.target.value)}
            placeholder="Cari ringkasan, aksi, entitas, aktor..."
          />
        </div>

        <Input
          type="date"
          aria-label="Dari tanggal"
          value={filters.dateFrom}
          max={filters.dateTo || undefined}
          onChange={(e) => onFilterChange("dateFrom", e.target.value)}
        />
        <Input
          type="date"
          aria-label="Sampai tanggal"
          value={filters.dateTo}
          min={filters.dateFrom || undefined}
          onChange={(e) => onFilterChange("dateTo", e.target.value)}
        />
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
