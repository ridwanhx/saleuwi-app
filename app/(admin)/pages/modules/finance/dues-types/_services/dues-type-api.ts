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

type RegionRtRow = {
  id: string;
  nomor: number;
  nama?: string | null;
  rw?: { kode?: string; nama?: string } | null;
};

const byId = (id: string) => `${BASE}/${encodeURIComponent(id)}`;

export const duesTypeApi = {
  async listRts(): Promise<Array<{ id: string; label: string }>> {
    const res = await fetch("/api/regions/rt", { cache: "no-store" });
    const json = (await res.json()) as {
      status: boolean;
      message?: string;
      data?: RegionRtRow[];
    };
    if (!res.ok || !json.status || !Array.isArray(json.data)) {
      throw new Error(json.message || "Gagal memuat daftar RT");
    }
    return json.data.map((rt) => {
      const rtLabel = `RT ${String(rt.nomor).padStart(2, "0")}`;
      const rwLabel = rt.rw?.kode ? ` / ${rt.rw.kode}` : "";
      return {
        id: rt.id,
        label: `${rtLabel}${rwLabel}`,
      };
    });
  },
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
