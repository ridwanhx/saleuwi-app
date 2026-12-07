"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { InfoRow } from "../../../user/_components/detail/info-row";
import { formatDate } from "../../../user/_utils/user-formatters";
import type { AuditLog } from "../../_types/audit-log";
import { formatJson, formatWilayah } from "../../_utils/audit-log-formatters";

type AuditLogDetailModalProps = {
  log: AuditLog | null;
  onClose: () => void;
};

function JsonBlock({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <p className="text-sm font-medium">{label}</p>
      <pre className="max-h-64 overflow-auto rounded-md border border-border bg-muted/50 p-3 font-mono text-xs">
        {formatJson(value)}
      </pre>
    </div>
  );
}

export function AuditLogDetailModal({ log, onClose }: AuditLogDetailModalProps) {
  return (
    <Modal
      open={Boolean(log)}
      onClose={onClose}
      title="Detail Log Aktivitas"
      description={log?.ringkasan ?? "Rincian perubahan data yang tercatat."}
      footer={
        <Button type="button" variant="outline" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      {log && (
        <div className="space-y-4">
          <div className="space-y-2 text-sm">
            <InfoRow label="Waktu" value={formatDate(log.createdAt, "dateTime")} />
            <InfoRow label="Aktor" value={log.actor?.nama ?? "Sistem"} />
            <InfoRow label="Peran" value={log.actorRole ?? "-"} />
            <InfoRow label="Aksi" value={log.aksi} />
            <InfoRow label="Entitas" value={log.entitas} />
            <InfoRow label="ID Entitas" value={log.entitasId ?? "-"} valueClassName="font-mono text-xs" />
            <InfoRow label="Wilayah" value={formatWilayah(log)} />
            <InfoRow label="IP Address" value={log.ipAddress ?? "-"} valueClassName="font-mono text-xs" />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <JsonBlock label="Data Lama" value={log.dataLama} />
            <JsonBlock label="Data Baru" value={log.dataBaru} />
          </div>
        </div>
      )}
    </Modal>
  );
}
