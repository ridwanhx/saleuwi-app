import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { InfoRow } from "./info-row";
import type { KkDetailView } from "../../_utils/kk-detail-mapper";
import { getStatusBadgeVariant } from "../../_utils/kk-formatters";

const MONO = "break-all font-mono text-xs";

export function KkProfileCard({ detail }: { detail: KkDetailView }) {
  const isInactive = detail.status.toUpperCase() === "NONAKTIF";

  return (
    <Card className="h-fit lg:col-span-1">
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col items-center text-center">
          <Avatar name={detail.title} size="lg" className="mx-auto shrink-0" />
          <h2 className="mt-3 w-full truncate text-base font-semibold sm:text-lg">
            {detail.title}
          </h2>
          <p className="mt-0.5 w-full break-all font-mono text-xs text-muted-foreground sm:text-sm">
            {detail.noKk}
          </p>
          <Badge variant={getStatusBadgeVariant(detail.status)} className="mt-2.5">
            {detail.status}
          </Badge>
        </div>

        <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-xs sm:text-sm">
          <InfoRow label="KK ID" value={detail.id} valueClassName={MONO} />
          <InfoRow label="Wilayah" value={detail.wilayah} valueClassName="font-medium" />
          <InfoRow label="Alamat" value={detail.alamat} />
          <InfoRow label="Kode pos" value={detail.kodePos} />
          <InfoRow label="Terdaftar sejak" value={detail.tanggalTerdaftar} />
          <InfoRow label="KK dikeluarkan" value={detail.tanggalDikeluarkan} />
          {isInactive && (
            <>
              <InfoRow label="Dinonaktifkan pada" value={detail.dinonaktifkanPada} />
              <InfoRow label="Alasan" value={detail.alasanNonaktif} />
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
