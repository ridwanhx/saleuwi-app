import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import {
  RECIPIENT_STATUS_LABEL,
  RECIPIENT_STATUSES,
  STATUS_SELECT_CLASS,
} from "../../_constants/social-assistance";
import type { RecipientStatus } from "../../_types/social-assistance";
import { toRecipientStatus } from "../../_utils/social-assistance-formatters";

type RecipientStatusSelectProps = {
  status: string;
  label: string;
  readOnly?: boolean;
  disabled?: boolean;
  onChange: (next: RecipientStatus) => void;
};

export function RecipientStatusSelect({
  status,
  label,
  readOnly = false,
  disabled,
  onChange,
}: RecipientStatusSelectProps) {
  const value = toRecipientStatus(status);

  if (readOnly) {
    return (
      <span
        className={cn(
          "inline-flex h-7 items-center rounded-full border px-2.5 text-xs font-semibold",
          STATUS_SELECT_CLASS[value],
        )}
      >
        {RECIPIENT_STATUS_LABEL[value]}
      </span>
    );
  }

  return (
    <div className="relative inline-flex items-center">
      <select
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as RecipientStatus)}
        className={cn(
          "h-7 cursor-pointer appearance-none rounded-full border py-0.5 pl-2.5 pr-7 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
          STATUS_SELECT_CLASS[value],
        )}
      >
        {RECIPIENT_STATUSES.map((option) => (
          <option key={option} value={option} className="bg-background text-foreground">
            {RECIPIENT_STATUS_LABEL[option]}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 opacity-75" />
    </div>
  );
}
