"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ExternalLink, Paperclip } from "lucide-react";
import { RECIPIENT_STATUS_LABEL } from "../../_constants/social-assistance";
import type { Recipient, RecipientStatus } from "../../_types/social-assistance";
import { formatPeriod, getFamilyTitle } from "../../_utils/social-assistance-formatters";
import Link from "next/link";

type RecipientDetailModalProps = {
  recipient: Recipient | null;
  onClose: () => void;
};

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="text-sm text-foreground">{value}</div>
    </div>
  );
}

export function RecipientDetailModal({ recipient, onClose }: RecipientDetailModalProps) {
  if (!recipient) return null;

  const title = getFamilyTitle(recipient);
  const { program, familyCard, attachment } = recipient;
  const addressParts = [
    familyCard.rt?.nomor ? `RT ${familyCard.rt.nomor}` : null,
    familyCard.alamatJalan
      ? `${familyCard.alamatJalan}${familyCard.nomorRumah ? ` No. ${familyCard.nomorRumah}` : ""}`
      : null,
  ].filter(Boolean);

  return (
    <Modal
      open={Boolean(recipient)}
      onClose={onClose}
      title="Detail Penerima Bansos"
      description={`${title} · ${program.nama ?? "-"}`}
      footer={
        <Button type="button" variant="outline" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      <div className="space-y-5 px-1 py-1">
        <div className="space-y-3 rounded-lg border border-border p-4">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Kartu Keluarga
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <DetailRow label="Kepala Keluarga" value={<span className="font-medium">{title}</span>} />
            <DetailRow
              label="Nomor KK"
              value={<span className="font-mono text-xs">{familyCard.noKk || "-"}</span>}
            />
            <div className="sm:col-span-2">
              <DetailRow
                label="Alamat"
                value={addressParts.length > 0 ? addressParts.join(" · ") : "-"}
              />
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-border p-4">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Program & Penyaluran
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <DetailRow
              label="Program Bansos"
              value={<span className="font-medium">{program.nama ?? "-"}</span>}
            />
            <DetailRow label="Penyelenggara" value={program.penyelenggara ?? "-"} />
            <DetailRow
                label="Status"
                value={
                    <Badge variant="outline">
                    {RECIPIENT_STATUS_LABEL[recipient.status as RecipientStatus] ?? recipient.status}
                    </Badge>
                }
            />
            <DetailRow
              label="Periode"
              value={formatPeriod(recipient.periodeMulai, recipient.periodeSelesai)}
            />
            <div className="sm:col-span-2">
              <DetailRow
                label="No. Referensi"
                value={<span className="font-mono text-xs">{recipient.noReferensi || "-"}</span>}
              />
            </div>
          </div>
        </div>

        <div className="space-y-2 rounded-lg border border-border p-4">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Berkas Pendukung
          </h4>
          {attachment ? (
            <Link
              href={`/api/attachments/${attachment.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-primary transition-colors hover:bg-muted"
            >
              <Paperclip className="h-4 w-4 shrink-0" />
              <span className="truncate">{attachment.namaAsli}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </Link>
          ) : (
            <p className="text-sm text-muted-foreground">Tidak ada berkas pendukung.</p>
          )}
        </div>

        <div className="space-y-2 rounded-lg border border-border p-4">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Catatan
          </h4>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
            {recipient.catatan?.trim() ? recipient.catatan : "-"}
          </p>
        </div>
      </div>
    </Modal>
  );
}