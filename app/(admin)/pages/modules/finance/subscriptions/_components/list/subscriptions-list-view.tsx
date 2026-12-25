"use client";

import { useDuesTypeOptions } from "../../_hooks/use-dues-type-options";
import { SubscriptionsListHeader } from "./subscriptions-list-header";
import { SubscriptionsPanel } from "./subscriptions-panel";

export function SubscriptionsListView({ canManage = false }: { canManage?: boolean }) {
  const duesTypes = useDuesTypeOptions();

  return (
    <div className="space-y-6">
      <SubscriptionsListHeader />
      <SubscriptionsPanel canManage={canManage} duesTypes={duesTypes} />
    </div>
  );
}
