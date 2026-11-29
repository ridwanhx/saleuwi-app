import type { HistoryRow } from "../../_types/resident-detail";
import { DETAIL_ROW_CLASS, DetailTableCard } from "./detail-table-card";

export function ResidentHistoryTable({ rows }: { rows: HistoryRow[] }) {
  return (
    <DetailTableCard
      title="Riwayat Status"
      columns={["Tanggal Efektif", "Perubahan", "Keterangan", "Alamat Tujuan"]}
      minWidth="min-w-150"
    >
      {rows.length === 0 ? (
        <tr>
          <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
            Belum ada riwayat status.
          </td>
        </tr>
      ) : (
        rows.map((row) => (
          <tr key={row.id} className={DETAIL_ROW_CLASS}>
            <td className="whitespace-nowrap px-4 py-3 font-medium">{row.date}</td>
            <td className="whitespace-nowrap px-4 py-3">{row.change}</td>
            <td className="min-w-40 px-4 py-3 text-muted-foreground">{row.note}</td>
            <td className="min-w-40 px-4 py-3 text-muted-foreground">{row.destination}</td>
          </tr>
        ))
      )}
    </DetailTableCard>
  );
}
