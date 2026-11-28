import { Badge } from "@/components/ui/badge";
import { DETAIL_ROW_CLASS, DetailTableCard } from "./detail-table-card";
import type { KkDetailView } from "../../_utils/kk-detail-mapper";
import { getStatusBadgeVariant } from "../../_utils/kk-formatters";

export function KkMemberTable({ rows }: { rows: KkDetailView["members"] }) {
  return (
    <DetailTableCard
      title="Anggota Keluarga"
      columns={["Nama", "Hubungan", "Jenis Kelamin", "Tanggal Lahir", "Status"]}
      minWidth="min-w-150"
    >
      {rows.length === 0 ? (
        <tr>
          <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
            Belum ada anggota pada kartu keluarga ini.
          </td>
        </tr>
      ) : (
        rows.map((member) => (
          <tr key={member.id} className={DETAIL_ROW_CLASS}>
            <td className="px-4 py-3 font-medium">{member.nama}</td>
            <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{member.hubungan}</td>
            <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
              {member.jenisKelamin}
            </td>
            <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
              {member.tanggalLahir}
            </td>
            <td className="px-4 py-3">
              <Badge variant={getStatusBadgeVariant(member.status)}>{member.status}</Badge>
            </td>
          </tr>
        ))
      )}
    </DetailTableCard>
  );
}
