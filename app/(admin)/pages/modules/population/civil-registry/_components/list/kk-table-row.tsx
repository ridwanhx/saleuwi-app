import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Ban, Eye, Pencil, Users } from "lucide-react";
import Link from "next/link";
import { KK_ROUTES } from "../../_constants/civil-registry";
import type { KartuKeluarga, KkStatus } from "../../_types/civil-registry";
import {
  formatAlamat,
  formatDate,
  formatWilayah,
  getKkTitle,
  normalizeKkStatus,
} from "../../_utils/kk-formatters";
import { KkStatusSelect } from "./kk-status-select";

const ACTION_BASE =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors";
const ACTION_DEFAULT = cn(ACTION_BASE, "hover:bg-muted hover:text-foreground");
const ACTION_DANGER = cn(
  ACTION_BASE,
  "hover:bg-destructive/10 hover:text-destructive",
);

type KkTableRowProps = {
  kk: KartuKeluarga;
  selected: boolean;
  updatingStatus: boolean;
  canManage?: boolean;
  onToggle: (id: string) => void;
  onStatusChange?: (id: string, next: KkStatus) => void;
  onEdit?: (kk: KartuKeluarga) => void;
  onDeactivate?: (kk: KartuKeluarga) => void;
};

export function KkTableRow({
  kk,
  selected,
  updatingStatus,
  canManage = false,
  onToggle,
  onStatusChange,
  onEdit,
  onDeactivate,
}: KkTableRowProps) {
  const title = getKkTitle(kk);
  const detailHref = KK_ROUTES.detail(kk.id);
  const isActive = normalizeKkStatus(kk.status) === "AKTIF";

  return (
    <tr
      className={cn(
        "border-b border-border last:border-0",
        selected ? "bg-muted/60" : "hover:bg-muted/50",
      )}
    >
      {canManage && (
        <td className="px-4 py-3">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={selected}
            onChange={() => onToggle(kk.id)}
            aria-label={`Select ${title}`}
          />
        </td>
      )}

      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-500 to-blue-600 text-white">
            <Users className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <Link
              href={detailHref}
              className="block truncate text-left font-medium transition-colors hover:text-primary"
            >
              {title}
            </Link>
            <p className="font-mono text-xs text-muted-foreground">{kk.noKk}</p>
          </div>
        </div>
      </td>

      <td className="min-w-48 px-4 py-3 text-xs">{formatAlamat(kk)}</td>
      <td className="whitespace-nowrap px-4 py-3 text-xs">
        {formatWilayah(kk.rt)}
      </td>
      <td className="px-4 py-3 text-xs">{kk.jumlahJiwa} jiwa</td>
      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
        {formatDate(kk.tanggalTerdaftar)}
      </td>

      <td className="px-4 py-3">
        {canManage && onStatusChange ? (
          <KkStatusSelect
            status={kk.status}
            label={`Ubah status ${title}`}
            disabled={updatingStatus}
            onChange={(next) => onStatusChange(kk.id, next)}
          />
        ) : (
          <Badge variant={isActive ? "success" : "warning"}>
            {isActive ? "AKTIF" : "NONAKTIF"}
          </Badge>
        )}
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <Link href={detailHref} aria-label="View" className={ACTION_DEFAULT}>
            <Eye className="h-4 w-4" />
          </Link>
          {/* Service hanya mengizinkan edit & nonaktifkan untuk KK aktif. */}
          {canManage && isActive && (
            <>
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(kk)}
                  aria-label="Edit"
                  className={ACTION_DEFAULT}
                >
                  <Pencil className="h-4 w-4" />
                </button>
              )}
              {onDeactivate && (
                <button
                  type="button"
                  onClick={() => onDeactivate(kk)}
                  aria-label="Nonaktifkan"
                  className={ACTION_DANGER}
                >
                  <Ban className="h-4 w-4" />
                </button>
              )}
            </>
          )}
        </div>
      </td>
    </tr>
  );
}