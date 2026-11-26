import {
  AssignUserRolePayload,
  UpdateUserRolePayload,
  UserRoleItem,
  UserRoleOptions,
} from "../_types/user-role";

interface ApiResponse<T> {
  status: boolean;
  message: string;
  data?: T;
}

async function parseResponse<T>(res: Response): Promise<T> {
  const json = (await res.json()) as ApiResponse<T>;
  if (!res.ok || !json.status) {
    throw new Error(json.message || "Terjadi kesalahan pada server");
  }
  return json.data as T;
}

export async function fetchUserRolesApi(params: {
  userId: string;
  onlyActive?: boolean;
}): Promise<UserRoleItem[]> {
  const query = new URLSearchParams({ userId: params.userId });
  if (params.onlyActive) {
    query.set("onlyActive", "true");
  }

  const res = await fetch(`/api/user-roles?${query.toString()}`, {
    cache: "no-store",
  });
  return parseResponse<UserRoleItem[]>(res);
}

export async function fetchUserRoleOptionsApi(): Promise<UserRoleOptions> {
  const res = await fetch("/api/user-roles/options", { cache: "no-store" });
  return parseResponse<UserRoleOptions>(res);
}

export async function assignUserRoleApi(
  payload: AssignUserRolePayload
): Promise<UserRoleItem> {
  const res = await fetch("/api/user-roles", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse<UserRoleItem>(res);
}

export async function updateUserRoleApi(
  id: string,
  payload: UpdateUserRolePayload
): Promise<UserRoleItem> {
  const res = await fetch(`/api/user-roles/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse<UserRoleItem>(res);
}

export async function revokeUserRoleApi(
  id: string,
  berlakuSampai?: string
): Promise<UserRoleItem> {
  const query = berlakuSampai
    ? `?berlakuSampai=${encodeURIComponent(berlakuSampai)}`
    : "";

  const res = await fetch(`/api/user-roles/${id}${query}`, {
    method: "DELETE",
  });
  return parseResponse<UserRoleItem>(res);
}