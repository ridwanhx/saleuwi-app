"use client";

import { useState } from "react";
import { useDuesTypeOptions } from "../../_hooks/use-dues-type-options";
import type { BillTabId } from "../../_types/bills";
import { BillsListHeader } from "./bills-list-header";
import { BillsPanel } from "./bills-panel";
import { BillsTabs } from "./bills-tabs";
import { SubscriptionsPanel } from "./subscriptions-panel";

type BillsListViewProps = {
  canManageBills?: boolean;
  canReadSubscriptions?: boolean;
  canManageSubscriptions?: boolean;
};

/** Komposisi halaman: header + tab. State tiap tab ada di panelnya masing-masing. */
export function BillsListView({
  canManageBills = false,
  canReadSubscriptions = false,
  canManageSubscriptions = false,
}: BillsListViewProps) {
  const [tab, setTab] = useState<BillTabId>("bills");
  const duesTypes = useDuesTypeOptions();

  const tabs: BillTabId[] = canReadSubscriptions ? ["bills", "subscriptions"] : ["bills"];

  return (
    <div className="space-y-6">
      <BillsListHeader />
      {tabs.length > 1 && <BillsTabs active={tab} tabs={tabs} onChange={setTab} />}

      {tab === "bills" ? (
        <BillsPanel canManage={canManageBills} duesTypes={duesTypes} />
      ) : (
        <SubscriptionsPanel canManage={canManageSubscriptions} duesTypes={duesTypes} />
      )}
    </div>
  );
}
