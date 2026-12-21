import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { RefreshCcw, Search } from "lucide-react";
import { METHOD_LABEL, STATUS_FILTER_OPTIONS } from "../../_constants/payment";
import type { StatusFilterId } from "../../_types/payment";

const METHOD_FILTER_OPTIONS = [
  { id: "ALL", label: "Semua metode" },
  ...Object.entries(METHOD_LABEL).map(([id, label]) => ({ id, label })),
];

type PaymentFiltersBarProps = {
  statusFilter: StatusFilterId;
  metodeFilter: string;
  periode: string;
  search: string;
  hasActiveFilter: boolean;
  onStatusChange: (value: StatusFilterId) => void;
  onMetodeChange: (value: string) => void;
  onPeriodeChange: (value: string) => void;
  onSearchChange: (value: string) => void;
  onResetFilters: () => void;
};

export function PaymentFiltersBar({
  statusFilter,
  metodeFilter,
  periode,
  search,
  hasActiveFilter,
  onStatusChange,
  onMetodeChange,
  onPeriodeChange,
  onSearchChange,
  onResetFilters,
}: PaymentFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Cari nama kepala keluarga atau Order ID"
            placeholder="Cari nama KK / Order ID..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        <Input
          type="month"
          aria-label="Filter berdasarkan periode tagihan"
          value={periode}
          onChange={(e) => onPeriodeChange(e.target.value)}
        />

        <Select
          aria-label="Filter berdasarkan metode pembayaran"
          value={metodeFilter}
          onChange={(e) => onMetodeChange(e.target.value)}
        >
          {METHOD_FILTER_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter berdasarkan status pembayaran"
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