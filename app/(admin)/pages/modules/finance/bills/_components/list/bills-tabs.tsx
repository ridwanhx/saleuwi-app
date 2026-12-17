import { cn } from "@/lib/utils";
import { BILL_TABS } from "../../_constants/bills";
import type { BillTabId } from "../../_types/bills";

type BillsTabsProps = {
  active: BillTabId;
  tabs: readonly BillTabId[];
  onChange: (tab: BillTabId) => void;
};

export function BillsTabs({ active, tabs, onChange }: BillsTabsProps) {
  return (
    <div role="tablist" className="flex gap-1 border-b border-border">
      {BILL_TABS.filter((tab) => tabs.includes(tab.id)).map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={tab.id === active}
          onClick={() => onChange(tab.id)}
          className={cn(
            "-mb-px cursor-pointer border-b-2 px-4 py-2 text-sm font-medium transition-colors",
            tab.id === active
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
