import { DUES_TYPE_FETCH_LIMIT } from "../_constants/dues-type";
import type {
  DuesType,
  DuesTypePayload,
  DuesTypeUpdatePayload,
  Tariff,
  TariffPayload,
} from "../_types/dues-type";

const BASE = "/api/finance/dues-types";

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

export const duesTypeApi = {
  list: () => request<DuesType[]>(`${BASE}?pageSize=${DUES_TYPE_FETCH_LIMIT}`),
  create: (payload: DuesTypePayload) =>
    request<Partial<DuesType>>(BASE, withJson("POST", payload)),
  update: (id: string, payload: DuesTypeUpdatePayload) =>
    request<Partial<DuesType>>(byId(id), withJson("PATCH", payload)),
  remove: (id: string) => request<unknown>(byId(id), { method: "DELETE" }),
  addTariff: (id: string, payload: TariffPayload) =>
    request<Tariff>(`${byId(id)}/tariffs`, withJson("POST", payload)),
  closeTariff: (tariffId: string, berlakuSampai: string) =>
    request<Tariff>(
      `/api/finance/tariffs/${encodeURIComponent(tariffId)}/close`,
      withJson("PATCH", { berlakuSampai }),
    ),
};
