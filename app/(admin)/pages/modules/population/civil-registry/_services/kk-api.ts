import type {
  KartuKeluarga,
  KkListMeta,
  KkPayload,
  RtOption,
  StatusFilterId,
} from "../_types/civil-registry";

const BASE = "/api/civil-registry";
// TODO: sesuaikan dengan endpoint daftar RT dari halaman manajemen wilayah.
const RT_OPTIONS_URL = "/api/regions/rt";

export type ApiResult<T> = {
  ok: boolean;
  message?: string;
  data?: T;
  meta?: KkListMeta;
};

async function request<T>(
  url: string,
  init?: RequestInit,
): Promise<ApiResult<T>> {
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

type ListParams = {
  page: number;
  pageSize: number;
  search?: string;
  status?: StatusFilterId;
};

export const kkApi = {
  list: ({ page, pageSize, search, status }: ListParams) => {
    const qs = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (search) qs.set("search", search);
    if (status && status !== "ALL") qs.set("status", status);
    return request<KartuKeluarga[]>(`${BASE}?${qs}`);
  },
  create: (payload: KkPayload) =>
    request<KartuKeluarga>(BASE, withJson("POST", payload)),
  update: (id: string, payload: Partial<KkPayload>) =>
    request<KartuKeluarga>(byId(id), withJson("PATCH", payload)),
  /** DELETE = nonaktifkan KK (bukan hapus permanen). */
  deactivate: (id: string, alasan: string) =>
    request<unknown>(byId(id), withJson("DELETE", { alasan })),
  reactivate: (id: string) =>
    request<unknown>(`${byId(id)}/reactivate`, { method: "POST" }),
  rtOptions: () => request<RtOption[]>(RT_OPTIONS_URL),
};
