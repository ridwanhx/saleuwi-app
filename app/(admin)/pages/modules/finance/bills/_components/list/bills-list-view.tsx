"use client";

import { useDuesTypeOptions } from "../../_hooks/use-dues-type-options";
import { BillsPanel } from "./bills-panel";

export function BillsListView({ canManage = false }: { canManage?: boolean }) {
  const duesTypes = useDuesTypeOptions();

  return <BillsPanel canManage={canManage} duesTypes={duesTypes} />;
}