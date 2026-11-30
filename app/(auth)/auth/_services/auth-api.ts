import type { LoginPayload, RegisterPayload } from "../_types/auth";

export type ApiResult = { ok: boolean; message?: string };

async function post(url: string, payload: unknown): Promise<ApiResult> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => null);
  return { ok: res.ok && Boolean(body?.status), message: body?.message };
}

export const authApi = {
  login: (payload: LoginPayload) => post("/api/auth/login", payload),
  register: (payload: RegisterPayload) => post("/api/auth/register", payload),
};
