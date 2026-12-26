import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { RefreshCcw, Search } from "lucide-react";
import type { DuesTypeOption } from "../../_types/bills";

type BillsFiltersBarProps = {
  status: string;
  statusOptions: readonly { id: string; label: string }[];
  periode?: string;
  jenisIuranId: string;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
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
  search,
  onSearchChange,
  searchPlaceholder,
  duesTypes,
  hasActiveFilter,
  onStatusChange,
  onPeriodeChange,
  onJenisIuranChange,
  onResetFilters,
}: BillsFiltersBarProps) {
  const showRt = new Set(duesTypes.map((d) => d.rtId)).size > 1;

  const formatFilterDuesLabel = (d: DuesTypeOption) => {
    if (!showRt) return d.nama;
    const rtLabel = `RT ${String(d.rt.nomor).padStart(2, "0")}`;
    return `${d.nama} · ${rtLabel}`;
  };

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
        <div className="relative w-full md:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Cari nama kepala keluarga atau jenis iuran"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder ?? "Cari nama warga / iuran..."}
            className="pl-9"
          />
        </div>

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
              {formatFilterDuesLabel(d)}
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