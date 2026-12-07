import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ArrowRightLeft, Eye, Pencil, User as UserIcon } from "lucide-react";
import Link from "next/link";
import {
  HUBUNGAN_KELUARGA_OPTIONS,
  JENIS_KELAMIN_OPTIONS,
  RESIDENT_ROUTES,
  STATUS_OPTIONS,
} from "../../_constants/resident";
import type { Resident } from "../../_types/resident";
import {
  formatDate,
  getLabel,
  getStatusBadgeVariant,
  isActiveStatus,
} from "../../_utils/resident-formatters";

const ACTION_BASE =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors";
const ACTION_DEFAULT = cn(ACTION_BASE, "hover:bg-muted hover:text-foreground");

type ResidentTableRowProps = {
  resident: Resident;
  nested?: boolean;
  onEdit: (resident: Resident) => void;
  onChangeStatus: (resident: Resident) => void;
};

export function ResidentTableRow({
  resident,
  nested = false,
  onEdit,
  onChangeStatus,
}: ResidentTableRowProps) {
  const detailHref = RESIDENT_ROUTES.detail(resident.id);

  return (
    <tr
      className={cn(
        "border-b border-border last:border-0 hover:bg-muted/50",
        nested && "bg-muted/20",
      )}
    >
      <td className={cn("px-4 py-3", nested && "pl-12")}>
        <div className={cn("flex items-center gap-3", nested && "border-l-2 border-primary/30 pl-3")}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-500 to-blue-600 text-white">
            <UserIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <Link
              href={detailHref}
              className="block truncate text-left font-medium transition-colors hover:text-primary"
            >
              {resident.namaLengkap}
            </Link>
            <p className="text-xs text-muted-foreground">
              {getLabel(JENIS_KELAMIN_OPTIONS, resident.jenisKelamin)}
            </p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3 font-mono text-xs">{resident.nik}</td>

      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
        {formatDate(resident.tanggalLahir)}
      </td>

      <td className="px-4 py-3 text-xs">
        {getLabel(HUBUNGAN_KELUARGA_OPTIONS, resident.hubunganKeluarga)}
      </td>

      <td className="px-4 py-3">
        <div className="flex flex-col items-start gap-1">
          <Badge variant={getStatusBadgeVariant(resident.status)}>
            {getLabel(STATUS_OPTIONS, resident.status)}
          </Badge>
          <span className="text-xs text-muted-foreground">
            sejak {formatDate(resident.statusSejak)}
          </span>
        </div>
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <Link href={detailHref} aria-label="View" className={ACTION_DEFAULT}>
            <Eye className="h-4 w-4" />
          </Link>
          {isActiveStatus(resident.status) && (
            <button
              type="button"
              onClick={() => onEdit(resident)}
              aria-label="Edit"
              className={ACTION_DEFAULT}
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {resident.status !== "MENINGGAL" && (
            <button
              type="button"
              onClick={() => onChangeStatus(resident)}
              aria-label="Ubah status"
              className={ACTION_DEFAULT}
            >
              <ArrowRightLeft className="h-4 w-4" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}