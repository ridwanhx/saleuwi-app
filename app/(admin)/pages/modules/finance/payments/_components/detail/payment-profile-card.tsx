import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { METHOD_LABEL } from "../../_constants/payment";
import type { PaymentDetail } from "../../_types/payment";
import { formatDate, formatRt, getKkTitle } from "../../_utils/payment-formatters";
import { PaymentStatusBadge } from "../shared/payment-status-badge";
import { InfoRow } from "./info-row";

const MONO = "break-all font-mono text-xs";

export function PaymentProfileCard({ payment }: { payment: PaymentDetail }) {
  const kk = payment.kartuKeluarga;
  const title = getKkTitle(kk);
  const address = [kk.alamatJalan, kk.nomorRumah].filter(Boolean).join(" No. ");

  return (
    <Card className="h-fit lg:col-span-1">
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col items-center text-center">
          <Avatar name={title} size="lg" className="mx-auto shrink-0" />
          <h2 className="mt-3 w-full truncate text-base font-semibold sm:text-lg">{title}</h2>
          <p className="mt-0.5 w-full break-all text-xs text-muted-foreground sm:text-sm">
            {kk.noKk}
          </p>
          <div className="mt-2.5">
            <PaymentStatusBadge status={payment.status} />
          </div>
        </div>

        <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-xs sm:text-sm">
          <InfoRow label="ID Pembayaran" value={payment.id} valueClassName={MONO} />
          <InfoRow label="Wilayah" value={formatRt(kk)} valueClassName="font-medium" />
          <InfoRow label="Alamat" value={address || "-"} />
          <InfoRow label="Metode" value={METHOD_LABEL[payment.metode] ?? payment.metode} />
          <InfoRow label="Dibuat" value={formatDate(payment.createdAt)} />
          <InfoRow label="Dibayar pada" value={formatDate(payment.dibayarPada)} />
          <InfoRow label="Diverifikasi" value={formatDate(payment.diverifikasiPada)} />
        </div>
      </CardContent>
    </Card>
  );
}
