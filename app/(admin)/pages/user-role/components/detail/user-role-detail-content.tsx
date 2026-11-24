import { UserRoleDetailData } from "../../_types/user-role-detail";
import {
  formatDateId,
  formatLevelScope,
  formatWilayahScope,
} from "../../_utils/user-role-formatters";
import { DetailTableCard } from "./detail-table-card";
import { InfoRow } from "./info-row";
import { UserRoleDetailStats } from "./user-role-detail-stats";
import { UserRoleHistoryTable } from "./user-role-history-table";

interface UserRoleDetailContentProps {
  detail: UserRoleDetailData;
}

export function UserRoleDetailContent({ detail }: UserRoleDetailContentProps) {
  return (
    <div className="space-y-4">
      <UserRoleDetailStats detail={detail} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <DetailTableCard
          title="Informasi Penugasan Role"
          description="Detail hak akses, scope wilayah, dan masa berlaku."
        >
          <InfoRow label="ID Penugasan" value={detail.id} />
          <InfoRow label="ID User" value={detail.userId} />
          <InfoRow
            label="Role"
            value={detail.role.nama ?? detail.role.kode ?? "-"}
          />
          <InfoRow
            label="Kode Role"
            value={detail.role.kode ?? "-"}
          />
          <InfoRow
            label="Level Scope"
            value={formatLevelScope(detail.role.levelScope)}
          />
          <InfoRow label="Wilayah" value={formatWilayahScope(detail)} />
          <InfoRow label="Berlaku Mulai" value={formatDateId(detail.berlakuMulai)} />
          <InfoRow
            label="Berlaku Sampai"
            value={formatDateId(detail.berlakuSampai)}
          />
          <InfoRow
            label="Status"
            value={detail.isAktif ? "Aktif" : "Dicabut / Nonaktif"}
          />
        </DetailTableCard>

        <DetailTableCard
          title="Informasi User & Wilayah"
          description="Data identitas akun terkait dan cakupan RW/RT."
        >
          <InfoRow label="Nama User" value={detail.user?.namaLengkap ?? "-"} />
          <InfoRow label="NIK" value={detail.user?.nik ?? "-"} />
          <InfoRow label="Email" value={detail.user?.email ?? "-"} />
          <InfoRow label="No. HP" value={detail.user?.noHp ?? "-"} />
          <InfoRow
            label="RW"
            value={detail.rw ? `${detail.rw.kode} - ${detail.rw.nama}` : "-"}
          />
          <InfoRow
            label="RT"
            value={detail.rt ? `RT ${detail.rt.nomor}${detail.rt.nama ? ` (${detail.rt.nama})` : ""}` : "-"}
          />
          <InfoRow label="Dibuat Pada" value={formatDateId(detail.createdAt)} />
          <InfoRow label="Diperbarui Pada" value={formatDateId(detail.updatedAt)} />
        </DetailTableCard>
      </div>

      <DetailTableCard
        title="Riwayat Penugasan Role User"
        description="Daftar penugasan role yang tercatat pada user ini."
      >
        <UserRoleHistoryTable items={detail.riwayatPenugasan ?? []} />
      </DetailTableCard>
    </div>
  );
}