import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCcw, Search } from "lucide-react";

type ProgramFiltersBarProps = {
  query: string;
  hasActiveFilter: boolean;
  onQueryChange: (value: string) => void;
  onResetFilters: () => void;
};

export function ProgramFiltersBar({
  query,
  hasActiveFilter,
  onQueryChange,
  onResetFilters,
}: ProgramFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="md:w-72">
        <Input
          icon={<Search className="h-4 w-4" />}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Cari nama program, penyelenggara..."
        />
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
