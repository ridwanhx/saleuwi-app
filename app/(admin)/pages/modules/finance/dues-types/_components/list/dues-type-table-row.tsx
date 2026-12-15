import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Eye, Pencil, Receipt, Trash2 } from "lucide-react";
import Link from "next/link";
import { DUES_TYPE_ROUTES } from "../../_constants/dues-type";
import type { DuesType } from "../../_types/dues-type";
import {
  formatTariffRange,
  formatWilayah,
  getActiveTariffs,
  getStatusBadgeVariant,
  toDuesTypeStatus,
} from "../../_utils/dues-type-formatters";

const ACTION_BASE =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors";
const ACTION_DEFAULT = cn(ACTION_BASE, "hover:bg-muted hover:text-foreground");
const ACTION_DANGER = cn(ACTION_BASE, "hover:bg-destructive/10 hover:text-destructive");

type DuesTypeTableRowProps = {
  duesType: DuesType;
  canManage: boolean;
  onEdit: (duesType: DuesType) => void;
  onDelete: (duesType: DuesType) => void;
};

export function DuesTypeTableRow({ duesType, canManage, onEdit, onDelete }: DuesTypeTableRowProps) {
  const detailHref = DUES_TYPE_ROUTES.detail(duesType.id);
  const activeTariffs = getActiveTariffs(duesType.tarifIuran);
  const tariffRange = formatTariffRange(activeTariffs);

  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/50">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-emerald-500 to-teal-600 text-white">
            <Receipt className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <Link
              href={detailHref}
              className="block truncate text-left font-medium transition-colors hover:text-primary"
            >
              {duesType.nama}
            </Link>
            <p className="font-mono text-xs text-muted-foreground">{duesType.kode}</p>
          </div>
        </div>
      </td>

      <td className="whitespace-nowrap px-4 py-3 text-xs font-medium">
        {formatWilayah(duesType.rt)}
      </td>

      <td className="px-4 py-3">
        {tariffRange ? (
          <div className="flex flex-col gap-0.5 text-xs">
            <span className="font-medium">{tariffRange}</span>
            <span className="text-muted-foreground">{activeTariffs.length} kategori berlaku</span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Belum ada tarif berlaku</span>
        )}
      </td>

      <td className="px-4 py-3 text-xs">{duesType.jumlahLanggananAktif} KK</td>

      <td className="px-4 py-3">
        <Badge variant={getStatusBadgeVariant(duesType.isAktif)}>
          {toDuesTypeStatus(duesType.isAktif)}
        </Badge>
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <Link href={detailHref} aria-label="View" className={ACTION_DEFAULT}>
            <Eye className="h-4 w-4" />
          </Link>
          {canManage && (
            <>
              <button
                type="button"
                onClick={() => onEdit(duesType)}
                aria-label="Edit"
                className={ACTION_DEFAULT}
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(duesType)}
                aria-label="Delete"
                className={ACTION_DANGER}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
