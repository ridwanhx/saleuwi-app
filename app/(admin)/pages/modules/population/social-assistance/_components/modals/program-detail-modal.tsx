"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { Program } from "../../_types/social-assistance";

type ProgramDetailModalProps = {
  open: boolean;
  program: Program | null;
  onClose: () => void;
};

export function ProgramDetailModal({
  open,
  program,
  onClose,
}: ProgramDetailModalProps) {
  if (!program) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={program.nama ?? "Detail Program Bansos"}
      description="Informasi lengkap program bantuan sosial."
      footer={
        <Button type="button" variant="outline" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="grid grid-cols-2 gap-3 rounded-lg border border-border/60 bg-muted/30 p-3.5">
          <div>
            <p className="text-xs text-muted-foreground">Penyelenggara</p>
            <p className="mt-0.5 font-medium">{program.penyelenggara || "-"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Status</p>
            <div className="mt-1">
              <Badge variant={program.isAktif ? "success" : "warning"}>
                {program.isAktif ? "Aktif" : "Nonaktif"}
              </Badge>
            </div>
          </div>
          <div className="col-span-2">
            <p className="text-xs text-muted-foreground">Total Penerima Terdaftar</p>
            <p className="mt-0.5 font-medium">
              {program._count?.penerima ?? 0} Kartu Keluarga
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Deskripsi Program
          </p>
          <div className="max-h-64 overflow-y-auto rounded-lg border border-border/60 bg-background p-3.5 text-sm leading-relaxed whitespace-pre-wrap text-foreground">
            {program.deskripsi?.trim() || "Tidak ada deskripsi untuk program ini."}
          </div>
        </div>
      </div>
    </Modal>
  );
}