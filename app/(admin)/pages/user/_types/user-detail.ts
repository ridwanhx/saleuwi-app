import type { retrieveUserById } from "@/services/user.service";

export type UserDetail = Awaited<ReturnType<typeof retrieveUserById>>;

export type RoleRow = {
  id: string;
  roleName: string;
  scope: string;
  period: string;
  status: string;
};

export type ActivityLog = {
  id: string;
  module: string;
  summary: string;
  date: string;
  status: string;
};
