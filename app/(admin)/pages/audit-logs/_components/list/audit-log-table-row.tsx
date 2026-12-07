import { Badge } from "@/components/ui/badge";
import { Eye } from "lucide-react";
import { formatDate } from "../../../user/_utils/user-formatters";
import type { AuditLog } from "../../_types/audit-log";
import { formatWilayah } from "../../_utils/audit-log-formatters";

type AuditLogTableRowProps = {
  log: AuditLog;
  onViewDetail: (log: AuditLog) => void;
};

export function AuditLogTableRow({ log, onViewDetail }: AuditLogTableRowProps) {
  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/50">
      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
        {formatDate(log.createdAt, "dateTime")}
      </td>

      <td className="px-4 py-3">
        <p className="font-medium">{log.actor?.nama ?? "Sistem"}</p>
        {log.actorRole && <p className="text-xs text-muted-foreground">{log.actorRole}</p>}
      </td>

      <td className="px-4 py-3">
        <Badge variant="info">{log.aksi}</Badge>
      </td>

      <td className="px-4 py-3">
        <p>{log.entitas}</p>
        {log.entitasId && (
          <p className="font-mono text-xs text-muted-foreground">{log.entitasId.slice(0, 8)}</p>
        )}
      </td>

      <td className="min-w-55 px-4 py-3 text-muted-foreground">{log.ringkasan ?? "-"}</td>

      <td className="whitespace-nowrap px-4 py-3 text-xs">{formatWilayah(log)}</td>

      <td className="px-4 py-3">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => onViewDetail(log)}
            aria-label="Lihat detail"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
