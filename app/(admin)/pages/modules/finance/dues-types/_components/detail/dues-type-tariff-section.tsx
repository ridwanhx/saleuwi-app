"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Layers, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FeedbackBanner, Tariff } from "../../_types/dues-type";
import {
  formatDateOnly,
  formatRupiah,
  getTariffBadge,
  getTariffStatus,
  todayISO,
} from "../../_utils/dues-type-formatters";
import { DuesTypeFeedbackBanner } from "../list/dues-type-feedback-banner";
import { AddTariffModal } from "../modals/add-tariff-modal";
import { CloseTariffModal } from "../modals/close-tariff-modal";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = ["Kategori", "Nominal", "Berlaku Mulai", "Berlaku Sampai", "Status"];

type DuesTypeTariffSectionProps = {
  duesTypeId: string;
  tariffs: Tariff[];
  canManage: boolean;
};

export function DuesTypeTariffSection({ duesTypeId, tariffs, canManage }: DuesTypeTariffSectionProps) {
  const router = useRouter();
  const [banner, setBanner] = useState<FeedbackBanner | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [closingTariff, setClosingTariff] = useState<Tariff | null>(null);
  const today = todayISO();

  const handleSuccess = (message: string) => {
    setBanner({ type: "success", text: message });
    router.refresh();
  };

  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-row items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <CardTitle className="text-base sm:text-lg">Riwayat Tarif</CardTitle>
        {canManage && (
          <Button size="sm" onClick={() => setIsAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Tambah Tarif
          </Button>
        )}
      </CardHeader>

      <CardContent className="p-0">
        <div className="px-4 pb-4 sm:px-6">
          <DuesTypeFeedbackBanner banner={banner} onDismiss={() => setBanner(null)} />
        </div>

        {tariffs.length === 0 ? (
          <EmptyState
            className="m-4"
            icon={<Layers className="h-8 w-8" />}
            title="Belum ada tarif"
            description="Tambahkan tarif agar tagihan untuk jenis iuran ini dapat dibuat."
            action={canManage ? { label: "Tambah tarif", onClick: () => setIsAddOpen(true) } : undefined}
          />
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="data-table w-full min-w-150 text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  {COLUMNS.map((column) => (
                    <th key={column} className={TH}>
                      {column}
                    </th>
                  ))}
                  {canManage && (
                    <th className="py-3 pr-4 text-center font-medium text-muted-foreground">Aksi</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {tariffs.map((tariff) => {
                  const status = getTariffBadge(getTariffStatus(tariff, today));
                  return (
                    <tr
                      key={tariff.id}
                      className="border-b border-border last:border-0 hover:bg-muted/50"
                    >
                      <td className="px-4 py-3 font-medium">{tariff.namaKategori}</td>
                      <td className="whitespace-nowrap px-4 py-3">{formatRupiah(tariff.nominal)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                        {formatDateOnly(tariff.berlakuMulai)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                        {formatDateOnly(tariff.berlakuSampai, "Tanpa batas")}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </td>
                      {canManage && (
                        <td className="px-4 py-3 text-center">
                          {tariff.berlakuSampai === null && (
                            <Button size="sm" variant="outline" onClick={() => setClosingTariff(tariff)}>
                              Tutup
                            </Button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>

      {canManage && (
        <>
          <AddTariffModal
            open={isAddOpen}
            duesTypeId={duesTypeId}
            onClose={() => setIsAddOpen(false)}
            onSuccess={handleSuccess}
          />
          <CloseTariffModal
            open={Boolean(closingTariff)}
            tariff={closingTariff}
            onClose={() => setClosingTariff(null)}
            onSuccess={handleSuccess}
          />
        </>
      )}
    </Card>
  );
}
