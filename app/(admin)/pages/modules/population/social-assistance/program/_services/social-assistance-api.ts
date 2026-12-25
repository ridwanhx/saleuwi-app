import type {
  PageMeta,
  Program,
  ProgramPayload,
} from "../_types/social-assistance";

const BASE = "/api/social-assistance";

export type ApiResult<T> = { ok: boolean; message?: string; data?: T; meta?: PageMeta };

async function request<T>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => null);
  return {
    ok: res.ok && Boolean(body?.status),
    message: body?.message,
    data: body?.data,
    meta: body?.meta,
  };
}

const withJson = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

const byId = (path: string, id: string) => `${BASE}/${path}/${encodeURIComponent(id)}`;

export const programApi = {
  list: () => request<Program[]>(`${BASE}/programs`),
  create: (payload: ProgramPayload) =>
    request<Program>(`${BASE}/programs`, withJson("POST", payload)),
  update: (id: string, payload: Partial<ProgramPayload>) =>
    request<Program>(byId("programs", id), withJson("PATCH", payload)),
};

