import { cn } from "@/lib/utils";
import { Eye, HandHeart, Paperclip, Pencil } from "lucide-react";
import type { Recipient, RecipientStatus } from "../../_types/social-assistance";
import { formatPeriod, getFamilyTitle } from "../../_utils/social-assistance-formatters";
import { RecipientStatusSelect } from "./recipient-status-select";
import Link from "next/link";

const ACTION_BASE =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors";
const ACTION_DEFAULT = cn(ACTION_BASE, "hover:bg-muted hover:text-foreground");

const empty = <span className="text-muted-foreground">-</span>;

type RecipientTableRowProps = {
  recipient: Recipient;
  canManage: boolean;
  updatingStatus: boolean;
  onStatusChange: (id: string, next: RecipientStatus) => void;
  onView: (recipient: Recipient) => void;
  onEdit: (recipient: Recipient) => void;
};

export function RecipientTableRow({
  recipient,
  canManage,
  updatingStatus,
  onStatusChange,
  onView,
  onEdit,
}: RecipientTableRowProps) {
  const title = getFamilyTitle(recipient);
  const { familyCard, program } = recipient;

  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/50">
      {/* Kolom 1: Kepala Keluarga & KK */}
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

      {/* Kolom 2: Program Bansos */}
      <td className="px-4 py-3">
        <p className="font-medium">{program.nama ?? "-"}</p>
        <p className="text-xs text-muted-foreground">{program.penyelenggara ?? "-"}</p>
      </td>

      {/* Kolom 3: Periode */}
      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
        {formatPeriod(recipient.periodeMulai, recipient.periodeSelesai)}
      </td>

      {/* Kolom 4: No. Referensi & Dokumen Pendukung */}
      <td className="px-4 py-3">
        <div className="flex flex-col items-start gap-1">
          <span className="font-mono text-xs">{recipient.noReferensi || empty}</span>
          {recipient.attachment && (
            <Link
              href={`/api/attachments/${recipient.attachment.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-44 items-center gap-1 text-xs text-primary hover:underline"
              title={recipient.attachment.namaAsli}
            >
              <Paperclip className="h-3 w-3 shrink-0" />
              <span className="truncate">{recipient.attachment.namaAsli}</span>
            </Link>
          )}
        </div>
      </td>

      {/* Kolom 5: Status */}
      <td className="px-4 py-3">
        <RecipientStatusSelect
          status={recipient.status}
          label={`Ubah status ${title}`}
          readOnly={!canManage}
          disabled={updatingStatus}
          onChange={(next) => onStatusChange(recipient.id, next)}
        />
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => onView(recipient)}
            aria-label="Lihat detail"
            title="Lihat detail"
            className={ACTION_DEFAULT}
          >
            <Eye className="h-4 w-4" />
          </button>

          {canManage && (
            <button
              type="button"
              onClick={() => onEdit(recipient)}
              aria-label="Edit"
              title="Edit"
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