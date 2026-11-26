import { LevelScope } from "@/app/generated/prisma/client";

export interface RoleOption {
  id: number;
  kode: string | null;
  nama: string | null;
  levelScope: LevelScope;
}

export interface RwOption {
  id: string;
  kode: string;
  nama: string;
}

export interface RtOption {
  id: string;
  nomor: number;
  nama: string | null;
  rwId: string;
}

export interface UserOption {
  id: string;
  nik: string | null;
  email: string | null;
  noHp: string | null;
  namaLengkap?: string | null;
}

export interface UserRoleItem {
  id: string;
  userId: string;
  roleId: number;
  rwId: string | null;
  rtId: string | null;
  berlakuMulai: string;
  berlakuSampai: string | null;
  isAktif: boolean;
  createdAt: string;
  updatedAt?: string;
  role: RoleOption;
  rw: RwOption | null;
  rt: RtOption | null;
  user?: UserOption;
}

export interface AssignUserRolePayload {
  userId: string;
  roleId: number;
  rwId?: string | null;
  rtId?: string | null;
  berlakuMulai?: string;
  berlakuSampai?: string | null;
  deactivatePreviousSameRole?: boolean;
}

export interface UpdateUserRolePayload {
  rwId?: string | null;
  rtId?: string | null;
  berlakuMulai?: string;
  berlakuSampai?: string | null;
  isAktif?: boolean;
}

export interface UserRoleFormState {
  userId: string;
  roleId: string;
  rwId: string;
  rtId: string;
  berlakuMulai: string;
  berlakuSampai: string;
  deactivatePreviousSameRole: boolean;
}

export interface UserRoleOptions {
  users: UserOption[];
  roles: RoleOption[];
  rws: RwOption[];
  rts: RtOption[];
}