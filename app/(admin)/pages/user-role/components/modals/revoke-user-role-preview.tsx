import { UserRoleItem } from "../../_types/user-role";
import {
  formatDateId,
  formatLevelScope,
  formatWilayahScope,
} from "../../_utils/user-role-formatters";

interface RevokeUserRolePreviewProps {
  item: UserRoleItem;
}

export function RevokeUserRolePreview({ item }: RevokeUserRolePreviewProps) {
  return (
    <div className="rounded-md border bg-neutral-50 p-3 text-xs space-y-1.5">
      <div className="flex justify-between gap-2">
        <span className="text-neutral-500">Role</span>
        <span className="font-medium text-neutral-900">
          {item.role.nama ?? item.role.kode ?? "-"}
        </span>
      </div>
      <div className="flex justify-between gap-2">
        <span className="text-neutral-500">Scope</span>
        <span className="font-medium text-neutral-900">
          {formatLevelScope(item.role.levelScope)}
        </span>
      </div>
      <div className="flex justify-between gap-2">
        <span className="text-neutral-500">Wilayah</span>
        <span className="font-medium text-neutral-900">
          {formatWilayahScope(item)}
        </span>
      </div>
      <div className="flex justify-between gap-2">
        <span className="text-neutral-500">Masa Berlaku</span>
        <span className="font-medium text-neutral-900">
          {formatDateId(item.berlakuMulai)} - {formatDateId(item.berlakuSampai)}
        </span>
      </div>
    </div>
  );
}