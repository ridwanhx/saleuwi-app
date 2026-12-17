import { cn } from "@/lib/utils";
import { BILL_TABS } from "../../_constants/bills";
import type { BillTabId } from "../../_types/bills";

type BillsTabsProps = {
  active: BillTabId;
  tabs: readonly BillTabId[];
  onChange: (tab: BillTabId) => void;
};

export function BillsTabs({ active, tabs, onChange }: BillsTabsProps) {
  const visibleTabs = BILL_TABS.filter((tab) => tabs.includes(tab.id));

  return (
    <div
      role="tablist"
      aria-label="Navigasi langganan dan tagihan"
      className="inline-flex w-full items-center gap-1 rounded-xl border border-border bg-muted/60 p-1 sm:w-auto"
    >
      {visibleTabs.map((tab) => {
        const isActive = tab.id === active;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex-1 cursor-pointer rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-all sm:flex-initial",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
              isActive
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-card/50 hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}