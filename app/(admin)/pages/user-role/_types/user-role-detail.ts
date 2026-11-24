import { UserRoleItem } from "./user-role";

export interface UserRoleDetailData extends UserRoleItem {
  riwayatPenugasan?: UserRoleItem[];
}