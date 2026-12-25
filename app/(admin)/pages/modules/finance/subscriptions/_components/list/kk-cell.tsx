import { Home } from "lucide-react";
import type { KartuKeluargaSummary } from "../../_types/subscriptions";
import { formatAlamat, formatRt, getKkTitle } from "../../_utils/subscriptions-formatters";

export function KkCell({ kk }: { kk: KartuKeluargaSummary }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-500 to-blue-600 text-white">
        <Home className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="truncate font-medium">{getKkTitle(kk)}</p>
        <p className="text-xs text-muted-foreground">
          <span className="font-mono">{kk.noKk}</span> · {formatRt(kk.rt.nomor)}
        </p>
        <p className="truncate text-xs text-muted-foreground">{formatAlamat(kk)}</p>
      </div>
    </div>
  );
}
