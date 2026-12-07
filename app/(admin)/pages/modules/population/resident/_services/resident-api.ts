import type {
  KkOption,
  ListMeta,
  References,
  Resident,
  ResidentCreatePayload,
  ResidentEditData,
  ResidentKkGroup,
  ResidentListParams,
  ResidentUpdatePayload,
  StatusChangePayload,
} from "../_types/resident";

const BASE = "/api/residents";
// Endpoint daftar Kartu Keluarga (folder API civil-registry).
const KK_BASE = "/api/civil-registry";

export type ApiResult<T> = { ok: boolean; message?: string; data?: T; meta?: ListMeta };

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

const byId = (id: string) => `${BASE}/${encodeURIComponent(id)}`;

function toQuery(params: ResidentListParams): string {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") query.set(key, String(value));
  });
  return query.toString();
}

export const residentApi = {
  list: (params: ResidentListParams) => request<Resident[]>(`${BASE}?${toQuery(params)}`),
  listGrouped(params: ResidentListParams): Promise<ApiResult<ResidentKkGroup[]>> {
    const qs = toQuery(params);
    return request<ResidentKkGroup[]>(`/api/residents?${qs}${qs ? "&" : ""}grouped=true`);
  },
  detail: (id: string) => request<ResidentEditData>(byId(id)),
  create: (payload: ResidentCreatePayload) => request<unknown>(BASE, withJson("POST", payload)),
  update: (id: string, payload: ResidentUpdatePayload) =>
    request<unknown>(byId(id), withJson("PATCH", payload)),
  changeStatus: (id: string, payload: StatusChangePayload) =>
    request<unknown>(`${byId(id)}/status`, withJson("POST", payload)),
};

export const referenceApi = {
  get: () => request<References>("/api/reference"),
};

export const kkApi = {
  // ponytail: maks. 100 KK aktif (batas pageSize API). Ganti dengan pencarian bila satu RW punya lebih banyak.
  listActive: () => request<KkOption[]>(`${KK_BASE}?status=AKTIF&pageSize=100`),
};

