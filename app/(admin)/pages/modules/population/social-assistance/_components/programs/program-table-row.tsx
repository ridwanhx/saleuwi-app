import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Eye, Landmark, Pencil } from "lucide-react";
import type { Program } from "../../_types/social-assistance";

const ACTION_BASE =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors";
const ACTION_DEFAULT = cn(ACTION_BASE, "hover:bg-muted hover:text-foreground");

const empty = <span className="text-muted-foreground">-</span>;

type ProgramTableRowProps = {
  program: Program;
  canManage: boolean;
  onView: (program: Program) => void;
  onEdit: (program: Program) => void;
};

export function ProgramTableRow({
  program,
  canManage,
  onView,
  onEdit,
}: ProgramTableRowProps) {
  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/50">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-500 to-blue-600 text-white">
            <Landmark className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium">{program.nama ?? "-"}</p>
            <p className="line-clamp-1 max-w-xs text-xs text-muted-foreground">
              {program.deskripsi || "Tanpa deskripsi"}
            </p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3">{program.penyelenggara || empty}</td>

      <td className="px-4 py-3 text-center">{program._count?.penerima ?? 0}</td>

      <td className="px-4 py-3">
        <Badge variant={program.isAktif ? "success" : "warning"}>
          {program.isAktif ? "Aktif" : "Nonaktif"}
        </Badge>
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => onView(program)}
            aria-label="Lihat detail"
            className={ACTION_DEFAULT}
          >
            <Eye className="h-4 w-4" />
          </button>
          {canManage && (
            <button
              type="button"
              onClick={() => onEdit(program)}
              aria-label="Edit"
              className={ACTION_DEFAULT}
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}