import type {
  Bill,
  DuesTypeOption,
  GenerateBillsPayload,
  ListQuery,
  StopSubscriptionPayload,
  SubscribePayload,
  Subscription,
  KkOption,
} from "../_types/bills";

const FINANCE = "/api/finance";

export type PageMeta = { total: number; page: number; pageSize: number };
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

const toQuery = (query: ListQuery = {}) => {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : "";
};

export const billApi = {
  list: (query?: ListQuery) => request<Bill[]>(`${FINANCE}/bills${toQuery(query)}`),
  generate: (payload: GenerateBillsPayload) =>
    request<{ periode: string; eligible: number; createdCount: number }>(
      `${FINANCE}/bills/generate`,
      withJson("POST", payload),
    ),
};

export const subscriptionApi = {
  list: (query?: ListQuery) => request<Subscription[]>(`${FINANCE}/subscriptions${toQuery(query)}`),
  create: (payload: SubscribePayload) =>
    request<unknown>(`${FINANCE}/subscriptions`, withJson("POST", payload)),
  stop: (id: string, payload: StopSubscriptionPayload) =>
    request<unknown>(
      `${FINANCE}/subscriptions/${encodeURIComponent(id)}/stop`,
      withJson("PATCH", payload),
    ),
};

export const duesTypeApi = {
  list: () => request<DuesTypeOption[]>(`${FINANCE}/dues-types?pageSize=100`),
};

export const kkApi = {
  list: (query?: { rtId?: string; status?: string; search?: string; pageSize?: number }) =>
    request<KkOption[]>(`/api/civil-registry${toQuery({ pageSize: 100, ...query })}`),
};