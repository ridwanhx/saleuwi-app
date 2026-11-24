import { UserRoleItem } from "../../_types/user-role";
import {
  formatDateId,
  formatLevelScope,
  formatWilayahScope,
} from "../../_utils/user-role-formatters";

interface UserRoleHistoryTableProps {
  items: UserRoleItem[];
}

export function UserRoleHistoryTable({ items }: UserRoleHistoryTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-neutral-50 text-xs uppercase text-neutral-600">
          <tr>
            <th className="px-4 py-2.5">Role</th>
            <th className="px-4 py-2.5">Scope</th>
            <th className="px-4 py-2.5">Wilayah</th>
            <th className="px-4 py-2.5">Periode</th>
            <th className="px-4 py-2.5">Status</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-6 text-center text-neutral-500">
                Belum ada riwayat penugasan role.
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr key={item.id} className="border-b last:border-b-0">
                <td className="px-4 py-2.5 font-medium">
                  {item.role.nama ?? item.role.kode ?? "-"}
                </td>
                <td className="px-4 py-2.5">
                  {formatLevelScope(item.role.levelScope)}
                </td>
                <td className="px-4 py-2.5">{formatWilayahScope(item)}</td>
                <td className="px-4 py-2.5">
                  {formatDateId(item.berlakuMulai)} - {formatDateId(item.berlakuSampai)}
                </td>
                <td className="px-4 py-2.5">
                  {item.isAktif ? "Aktif" : "Dicabut"}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}