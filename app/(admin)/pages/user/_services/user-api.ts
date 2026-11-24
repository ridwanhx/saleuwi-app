import type { User, UserPayload } from "../_types/user";

const BASE = "/api/users";

export type ApiResult<T> = { ok: boolean; message?: string; data?: T };

async function request<T>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => null);
  return { ok: res.ok && Boolean(body?.status), message: body?.message, data: body?.data };
}

const withJson = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

const byId = (id: string) => `${BASE}/${encodeURIComponent(id)}`;

export const userApi = {
  list: () => request<User[]>(BASE),
  create: (payload: UserPayload) => request<User>(BASE, withJson("POST", payload)),
  update: (id: string, payload: Partial<UserPayload>) =>
    request<User>(byId(id), withJson("PATCH", payload)),
  remove: (id: string) => request<unknown>(byId(id), { method: "DELETE" }),
};
