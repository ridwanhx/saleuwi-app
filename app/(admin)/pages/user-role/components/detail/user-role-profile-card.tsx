import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { retrieveUserRoleDetail } from "@/services/user-role/retrieve-user-role-detail";
import {
  formatDateId,
  formatLevelScope,
  formatWilayahScope,
} from "../../_utils/user-role-formatters";
import { InfoRow } from "./info-row";

type DetailRecord = NonNullable<Awaited<ReturnType<typeof retrieveUserRoleDetail>>>["record"];

const MONO = "break-all font-mono text-xs";

export function UserRoleProfileCard({ record }: { record: DetailRecord }) {
  const { user, role } = record;
  const fullName = user.warga?.namaLengkap ?? user.email ?? "User";

  return (
    <Card className="h-fit lg:col-span-1">
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col items-center text-center">
          <Avatar name={fullName} size="lg" className="mx-auto shrink-0" />
          <h2 className="mt-3 w-full truncate text-base font-semibold sm:text-lg">{fullName}</h2>
          <p className="mt-0.5 w-full break-all text-xs text-muted-foreground sm:text-sm">
            {user.email ?? "-"}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{user.noHp ?? "-"}</p>
          <Badge variant={record.isAktif ? "success" : "warning"} className="mt-2.5">
            {record.isAktif ? "AKTIF" : "DICABUT"}
          </Badge>
        </div>

        <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-xs sm:text-sm">
          <InfoRow label="ID Penugasan" value={record.id} valueClassName={MONO} />
          <InfoRow label="User ID" value={record.userId} valueClassName={MONO} />
          <InfoRow label="NIK" value={user.nik ?? "-"} valueClassName={MONO} />
          <InfoRow label="Role" value={role.nama ?? role.kode ?? "-"} valueClassName="font-medium" />
          <InfoRow label="Kode Role" value={role.kode ?? "-"} valueClassName={MONO} />
          <InfoRow label="Level Scope" value={formatLevelScope(role.levelScope)} />
          <InfoRow label="Wilayah" value={formatWilayahScope(record)} valueClassName="font-medium" />
          <InfoRow label="Berlaku mulai" value={formatDateId(record.berlakuMulai)} />
          <InfoRow label="Berlaku sampai" value={formatDateId(record.berlakuSampai)} />
          <InfoRow label="Dibuat" value={formatDateId(record.createdAt)} />
          <InfoRow label="Diperbarui" value={formatDateId(record.updatedAt)} />
        </div>
      </CardContent>
    </Card>
  );
}
