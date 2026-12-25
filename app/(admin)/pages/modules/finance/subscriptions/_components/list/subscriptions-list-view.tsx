"use client";

import { useDuesTypeOptions } from "../../_hooks/use-dues-type-options";
import { SubscriptionsPanel } from "./subscriptions-panel";

export function SubscriptionsListView({ canManage = false }: { canManage?: boolean }) {
  const duesTypes = useDuesTypeOptions();

  return <SubscriptionsPanel canManage={canManage} duesTypes={duesTypes} />;
}