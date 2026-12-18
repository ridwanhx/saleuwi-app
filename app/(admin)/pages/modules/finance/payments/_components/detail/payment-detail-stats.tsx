import { GradientCard } from "@/components/ui/gradient-card";
import { ClipboardList, Receipt, Wallet } from "lucide-react";
import type { PaymentDetail } from "../../_types/payment";
import { formatRupiah } from "../../_utils/payment-formatters";

export function PaymentDetailStats({ payment }: { payment: PaymentDetail }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <GradientCard
        title="Total Bayar"
        value={formatRupiah(payment.totalBayar)}
        variant="primary"
        icon={<Wallet className="h-4 w-4" />}
      />
      <GradientCard
        title="Biaya Layanan"
        value={formatRupiah(payment.biayaLayanan)}
        variant="info"
        icon={<Receipt className="h-4 w-4" />}
      />
      <GradientCard
        title="Jumlah Tagihan"
        value={String(payment.items.length)}
        variant="success"
        icon={<ClipboardList className="h-4 w-4" />}
      />
    </div>
  );
}
