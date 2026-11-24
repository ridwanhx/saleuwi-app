import { Badge } from "@/components/ui/badge";
import { USER_DETAIL_PLACEHOLDER } from "../../_constants/user-detail-placeholder";
import { DETAIL_ROW_CLASS, DetailTableCard } from "./detail-table-card";

// TODO: masih dummy; ganti dengan data asli saat endpoint log aktivitas tersedia.
export function UserActivityTable() {
  return (
    <DetailTableCard
      title="Aktivitas Terakhir User"
      columns={["Modul", "Ringkasan", "Tanggal", "Status"]}
      minWidth="min-w-150"
    >
      {USER_DETAIL_PLACEHOLDER.recentActivityLogs.map((item) => (
        <tr key={item.id} className={DETAIL_ROW_CLASS}>
          <td className="whitespace-nowrap px-4 py-3 font-medium">{item.module}</td>
          <td className="min-w-55 px-4 py-3 text-muted-foreground">{item.summary}</td>
          <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{item.date}</td>
          <td className="px-4 py-3">
            <Badge variant="info">{item.status}</Badge>
          </td>
        </tr>
      ))}
    </DetailTableCard>
  );
}
