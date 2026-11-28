import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import {
  KK_STATUSES,
  STATUS_SELECT_CLASS,
} from "../../_constants/civil-registry";
import type { KkStatus } from "../../_types/civil-registry";
import { toKkStatus } from "../../_utils/kk-formatters";

type KkStatusSelectProps = {
  status: string;
  label: string;
  disabled?: boolean;
  onChange: (next: KkStatus) => void;
};

export function KkStatusSelect({
  status,
  label,
  disabled,
  onChange,
}: KkStatusSelectProps) {
  const value = toKkStatus(status);

  return (
    <div className="relative inline-flex items-center">
      <select
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as KkStatus)}
        className={cn(
          "h-7 cursor-pointer appearance-none rounded-full border py-0.5 pl-2.5 pr-7 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
          STATUS_SELECT_CLASS[value],
        )}
      >
        {KK_STATUSES.map((option) => (
          <option
            key={option}
            value={option}
            className="bg-background text-foreground"
          >
            {option}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 opacity-75" />
    </div>
  );
}
