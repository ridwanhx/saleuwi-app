import type { PaymentItem } from "../../_types/payment";
import { formatPeriode, formatRupiah } from "../../_utils/payment-formatters";
import { DETAIL_ROW_CLASS, DetailTableCard } from "./detail-table-card";

export function PaymentItemsTable({ items }: { items: PaymentItem[] }) {
  return (
    <DetailTableCard title="Rincian Tagihan" columns={["Jenis Iuran", "Periode", "Nominal"]} minWidth="min-w-96">
      {items.map((item) => (
        <tr key={item.tagihanId} className={DETAIL_ROW_CLASS}>
          <td className="px-4 py-3 font-medium">{item.jenisIuran.nama}</td>
          <td className="px-4 py-3">{formatPeriode(item.periode)}</td>
          <td className="px-4 py-3">{formatRupiah(item.nominalDialokasikan)}</td>
        </tr>
      ))}
    </DetailTableCard>
  );
}
