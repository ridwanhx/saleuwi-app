import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type InfoRowProps = {
  label: string;
  value: ReactNode;
  valueClassName?: string;
};

export function InfoRow({ label, value, valueClassName }: InfoRowProps) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className={cn("sm:text-right", valueClassName)}>{value}</span>
    </div>
  );
}
