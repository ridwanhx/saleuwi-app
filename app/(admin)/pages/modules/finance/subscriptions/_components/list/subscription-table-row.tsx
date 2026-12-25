import { Badge } from "@/components/ui/badge";
import { StopCircle } from "lucide-react";
import { STOP_REASON_LABEL, SUBSCRIPTION_STATUS_LABEL } from "../../_constants/subscriptions";
import type { Subscription, SubscriptionStatus } from "../../_types/subscriptions";
import {
  formatDate,
  formatRupiah,
  getSubscriptionBadgeVariant,
} from "../../_utils/subscriptions-formatters";
import { KkCell } from "./kk-cell";

type SubscriptionTableRowProps = {
  subscription: Subscription;
  canManage: boolean;
  onStop: (subscription: Subscription) => void;
};

export function SubscriptionTableRow({ subscription, canManage, onStop }: SubscriptionTableRowProps) {
  const isActive = subscription.status === "AKTIF";
  const statusLabel =
    SUBSCRIPTION_STATUS_LABEL[subscription.status as SubscriptionStatus] ?? subscription.status;

  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/50">
      <td className="px-4 py-3">
        <KkCell kk={subscription.kartuKeluarga} />
      </td>

      <td className="px-4 py-3">
        <p className="font-medium">{subscription.jenisIuran.nama}</p>
        <p className="font-mono text-xs text-muted-foreground">{subscription.jenisIuran.kode}</p>
      </td>

      <td className="px-4 py-3">
        <p className="font-medium">{formatRupiah(subscription.tarifIuran.nominal)}</p>
        <p className="text-xs text-muted-foreground">{subscription.tarifIuran.namaKategori}</p>
      </td>

      <td className="px-4 py-3 text-xs">{formatDate(subscription.tanggalMulai)}</td>

      <td className="px-4 py-3">
        <Badge variant={getSubscriptionBadgeVariant(subscription.status)}>{statusLabel}</Badge>
        {!isActive && (
          <p className="mt-1 text-xs text-muted-foreground">
            {formatDate(subscription.tanggalBerhenti)}
            {subscription.alasanBerhenti && ` · ${STOP_REASON_LABEL[subscription.alasanBerhenti]}`}
          </p>
        )}
      </td>

      {canManage && (
        <td className="px-4 py-3">
          <div className="flex items-center justify-end">
            {isActive && (
              <button
                type="button"
                onClick={() => onStop(subscription)}
                aria-label="Hentikan langganan"
                title="Hentikan langganan"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <StopCircle className="h-4 w-4" />
              </button>
            )}
          </div>
        </td>
      )}
    </tr>
  );
}
