import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { RefreshCcw, Search } from "lucide-react";
import { STATUS_FILTER_OPTIONS } from "../../_constants/social-assistance";
import type { Program, StatusFilterId } from "../../_types/social-assistance";

type RecipientFiltersBarProps = {
  query: string;
  programId: string;
  statusFilter: StatusFilterId;
  programs: Program[];
  hasActiveFilter: boolean;
  onQueryChange: (value: string) => void;
  onProgramChange: (value: string) => void;
  onStatusChange: (value: StatusFilterId) => void;
  onResetFilters: () => void;
};

export function RecipientFiltersBar({
  query,
  programId,
  statusFilter,
  programs,
  hasActiveFilter,
  onQueryChange,
  onProgramChange,
  onStatusChange,
  onResetFilters,
}: RecipientFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
        <div className="md:w-72">
          <Input
            icon={<Search className="h-4 w-4" />}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Cari kepala keluarga, no. KK, no. referensi..."
          />
        </div>

        <Select
          aria-label="Filter by program"
          value={programId}
          onChange={(e) => onProgramChange(e.target.value)}
        >
          <option value="ALL">Semua program</option>
          {programs.map((program) => (
            <option key={program.id} value={program.id}>
              {program.nama}
            </option>
          ))}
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
        <Button size="sm" variant="ghost" onClick={onResetFilters} className="justify-start lg:justify-center">
          <RefreshCcw className="h-4 w-4" />
          Reset filter
        </Button>
      )}
    </div>
  );
}
