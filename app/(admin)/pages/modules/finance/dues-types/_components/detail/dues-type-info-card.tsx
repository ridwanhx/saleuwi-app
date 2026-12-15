import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Receipt } from "lucide-react";
import type { DuesTypeDetail } from "../../_types/dues-type-detail";
import {
  formatDateTime,
  formatWilayah,
  getStatusBadgeVariant,
  toDuesTypeStatus,
} from "../../_utils/dues-type-formatters";
import { InfoRow } from "./info-row";

const MONO = "break-all font-mono text-xs";

export function DuesTypeInfoCard({ detail }: { detail: DuesTypeDetail }) {
  return (
    <Card className="h-fit lg:col-span-1">
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-emerald-500 to-teal-600 text-white">
            <Receipt className="h-7 w-7" />
          </div>
          <h2 className="mt-3 w-full truncate text-base font-semibold sm:text-lg">{detail.nama}</h2>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground sm:text-sm">{detail.kode}</p>
          <Badge variant={getStatusBadgeVariant(detail.isAktif)} className="mt-2.5">
            {toDuesTypeStatus(detail.isAktif)}
          </Badge>
        </div>

        <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-xs sm:text-sm">
          <InfoRow label="ID" value={detail.id} valueClassName={MONO} />
          <InfoRow label="Wilayah" value={formatWilayah(detail.rt)} valueClassName="font-medium" />
          <InfoRow label="Langganan aktif" value={`${detail.jumlahLanggananAktif} KK`} />
          <InfoRow label="Dibuat" value={formatDateTime(detail.createdAt)} />
          <InfoRow label="Diperbarui" value={formatDateTime(detail.updatedAt)} />
        </div>
      </CardContent>
    </Card>
  );
}
