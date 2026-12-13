import { retrieveUserById } from "@/services/user/retrieve-user-by-id";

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
