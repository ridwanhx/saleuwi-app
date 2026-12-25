import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { RefreshCcw, Search } from "lucide-react";
import type { ProgramStatusFilter } from "../../_hooks/use-program-filters";

type ProgramFiltersBarProps = {
  query: string;
  statusFilter: ProgramStatusFilter;
  hasActiveFilter: boolean;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: ProgramStatusFilter) => void;
  onResetFilters: () => void;
};

export function ProgramFiltersBar({
  query,
  statusFilter,
  hasActiveFilter,
  onQueryChange,
  onStatusChange,
  onResetFilters,
}: ProgramFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
        <div className="md:w-72">
          <Input
            icon={<Search className="h-4 w-4" />}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Cari nama program, penyelenggara..."
          />
        </div>

        <Select
          aria-label="Filter status program"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as ProgramStatusFilter)}
        >
          <option value="ALL">Semua status</option>
          <option value="ACTIVE">Aktif</option>
          <option value="INACTIVE">Tidak aktif</option>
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