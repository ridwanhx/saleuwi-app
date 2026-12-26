import { Badge } from "@/components/ui/badge";
import { StopCircle } from "lucide-react";
import { STOP_REASON_LABEL, SUBSCRIPTION_STATUS_LABEL } from "../../_constants/subscriptions";
import type { Subscription, SubscriptionStatus } from "../../_types/subscriptions";
import {
  formatDate,
  formatRupiah,
  getSubscriptionBadgeVariant,
} from "../../_utils/subscriptions-formatters";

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
    <div className="grid grid-cols-2 items-center gap-x-4 gap-y-3 rounded-lg border border-border bg-background px-4 py-3 sm:grid-cols-[minmax(160px,1.8fr)_minmax(130px,1.3fr)_minmax(110px,1fr)_minmax(110px,1fr)_auto]">
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">Jenis Iuran</p>
        <p className="truncate font-medium">{subscription.jenisIuran.nama}</p>
        <p className="font-mono text-[11px] text-muted-foreground">
          Kode: {subscription.jenisIuran.kode}
        </p>
      </div>

      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">Tarif / Bulan</p>
        <p className="font-medium tabular-nums">{formatRupiah(subscription.tarifIuran.nominal)}</p>
        <p className="truncate text-[11px] text-muted-foreground">
          {subscription.tarifIuran.namaKategori}
        </p>
      </div>

      <div>
        <p className="text-[11px] text-muted-foreground">Mulai Sejak</p>
        <p className="text-sm">{formatDate(subscription.tanggalMulai)}</p>
      </div>

      <div>
        <p className="mb-1 text-[11px] text-muted-foreground">Status</p>
        <Badge variant={getSubscriptionBadgeVariant(subscription.status)}>{statusLabel}</Badge>
        {!isActive && (
          <p className="mt-1 text-[11px] text-muted-foreground">
            {formatDate(subscription.tanggalBerhenti)}
            {subscription.alasanBerhenti && ` · ${STOP_REASON_LABEL[subscription.alasanBerhenti]}`}
          </p>
        )}
      </div>

      {canManage && (
        <div className="col-span-2 flex justify-end border-t border-border pt-2 sm:col-span-1 sm:border-t-0 sm:pt-0">
          {isActive && (
            <button
              type="button"
              onClick={() => onStop(subscription)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-destructive/20 px-2.5 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
              <StopCircle className="h-3.5 w-3.5" />
              Hentikan
            </button>
          )}
        </div>
      )}
    </div>
  );
}