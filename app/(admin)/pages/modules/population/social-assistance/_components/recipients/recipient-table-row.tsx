import { cn } from "@/lib/utils";
import { HandHeart, Pencil } from "lucide-react";
import type { Recipient, RecipientStatus } from "../../_types/social-assistance";
import { formatPeriod, getFamilyTitle } from "../../_utils/social-assistance-formatters";
import { RecipientStatusSelect } from "./recipient-status-select";

const ACTION_BASE =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors";
const ACTION_DEFAULT = cn(ACTION_BASE, "hover:bg-muted hover:text-foreground");

const empty = <span className="text-muted-foreground">-</span>;

type RecipientTableRowProps = {
  recipient: Recipient;
  canManage: boolean;
  updatingStatus: boolean;
  onStatusChange: (id: string, next: RecipientStatus) => void;
  onEdit: (recipient: Recipient) => void;
};

export function RecipientTableRow({
  recipient,
  canManage,
  updatingStatus,
  onStatusChange,
  onEdit,
}: RecipientTableRowProps) {
  const title = getFamilyTitle(recipient);
  const { familyCard, program } = recipient;

  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/50">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-emerald-500 to-teal-600 text-white">
            <HandHeart className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium">{title}</p>
            <p className="font-mono text-xs text-muted-foreground">{familyCard.noKk}</p>
            <p className="text-xs text-muted-foreground">
              RT {familyCard.rt.nomor} · {familyCard.alamatJalan} No. {familyCard.nomorRumah}
            </p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3">
        <p className="font-medium">{program.nama ?? "-"}</p>
        <p className="text-xs text-muted-foreground">{program.penyelenggara ?? "-"}</p>
      </td>

      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
        {formatPeriod(recipient.periodeMulai, recipient.periodeSelesai)}
      </td>

      <td className="px-4 py-3 font-mono text-xs">{recipient.noReferensi || empty}</td>

      <td className="px-4 py-3">
        <RecipientStatusSelect
          status={recipient.status}
          label={`Ubah status ${title}`}
          readOnly={!canManage}
          disabled={updatingStatus}
          onChange={(next) => onStatusChange(recipient.id, next)}
        />
      </td>

      {canManage && (
        <td className="px-4 py-3">
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onEdit(recipient)}
              aria-label="Edit"
              className={ACTION_DEFAULT}
            >
              <Pencil className="h-4 w-4" />
            </button>
          </div>
        </td>
      )}
    </tr>
  );
}
