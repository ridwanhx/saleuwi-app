"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Check, RefreshCcw, Search, X } from "lucide-react";
import {
    STATUS_FILTER_OPTIONS,
    type FeedbackBanner,
    type StatusFilterId,
} from "../_types/user";

type UserFiltersBarProps = {
  query: string;
  statusFilter: StatusFilterId;
  hasActiveFilter: boolean;
  banner: FeedbackBanner | null;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: StatusFilterId) => void;
  onResetFilters: () => void;
  onDismissBanner: () => void;
};

export function UserFiltersBar({
  query,
  statusFilter,
  hasActiveFilter,
  banner,
  onQueryChange,
  onStatusChange,
  onResetFilters,
  onDismissBanner,
}: UserFiltersBarProps) {
  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
          <div className="md:w-72">
            <Input
              icon={<Search className="h-4 w-4" />}
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Cari NIK, email, no. HP..."
            />
          </div>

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

      {banner && (
        <div
          className={cn(
            "mt-4 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm animate-fade-in",
            banner.type === "success"
              ? "border-success/30 bg-success/5 text-success"
              : "border-destructive/30 bg-destructive/5 text-destructive",
          )}
        >
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4" />
            {banner.text}
          </div>
          <button
            type="button"
            onClick={onDismissBanner}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}