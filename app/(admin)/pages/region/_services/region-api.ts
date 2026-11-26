import type { ApiResult } from "@/app/pages/user/_services/user-api";
import type { Rt, RtPayload, Rw, RwPayload } from "../_types/region";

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

const url = (kind: "rw" | "rt", id?: string) =>
  `/api/regions/${kind}${id ? `/${encodeURIComponent(id)}` : ""}`;

export const regionApi = {
  listRw: () => request<Rw[]>(url("rw")),
  createRw: (p: RwPayload) => request<Rw>(url("rw"), withJson("POST", p)),
  updateRw: (id: string, p: Partial<RwPayload>) => request<Rw>(url("rw", id), withJson("PATCH", p)),
  removeRw: (id: string) => request<unknown>(url("rw", id), { method: "DELETE" }),

  listRt: () => request<Rt[]>(url("rt")),
  createRt: (p: RtPayload) => request<Rt>(url("rt"), withJson("POST", p)),
  updateRt: (id: string, p: Partial<RtPayload>) => request<Rt>(url("rt", id), withJson("PATCH", p)),
  removeRt: (id: string) => request<unknown>(url("rt", id), { method: "DELETE" }),
};
