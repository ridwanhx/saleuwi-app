"use client";

import { useDuesTypeOptions } from "../../_hooks/use-dues-type-options";
import { BillsListHeader } from "./bills-list-header";
import { BillsPanel } from "./bills-panel";

export function BillsListView({ canManage = false }: { canManage?: boolean }) {
  const duesTypes = useDuesTypeOptions();

  return (
    <div className="space-y-6">
      <BillsListHeader />
      <BillsPanel canManage={canManage} duesTypes={duesTypes} />
    </div>
  );
}
