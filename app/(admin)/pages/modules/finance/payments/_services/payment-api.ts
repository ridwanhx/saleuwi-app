import { BERKAS_API, PAYABLE_BILLS_LIMIT } from "../_constants/payment";
import type {
  ManualPaymentPayload,
  PayableBill,
  Payment,
  PaymentDetail,
  PaymentMeta,
  QrisResult,
  VerifyDecision,
} from "../_types/payment";

const BASE = "/api/finance/payments";
const BILLS = "/api/finance/bills";

export type ApiResult<T> = { ok: boolean; message?: string; data?: T; meta?: PaymentMeta };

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

const query = (params: Record<string, string | number | undefined>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) search.set(key, String(value));
  });
  const text = search.toString();
  return text ? `?${text}` : "";
};

export const paymentApi = {
  list: (params: {
    status?: string;
    metode?: string;
    periode?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }) => {
    const query = new URLSearchParams();
    if (params.status && params.status !== "ALL") query.set("status", params.status);
    if (params.metode && params.metode !== "ALL") query.set("metode", params.metode);
    if (params.periode) query.set("periode", params.periode);
    if (params.search?.trim()) query.set("search", params.search.trim());
    if (params.page) query.set("page", String(params.page));
    if (params.pageSize) query.set("pageSize", String(params.pageSize));
    const qs = query.toString();
    return request<Payment[]>(`/api/finance/payments${qs ? `?${qs}` : ""}`);
  },

  getById: (id: string) =>
    request<PaymentDetail>(`${BASE}/${encodeURIComponent(id)}`),

  payableBills: () =>
    request<PayableBill[]>(
      `${BILLS}${query({ status: "BELUM_BAYAR", pageSize: PAYABLE_BILLS_LIMIT })}`,
    ),

  createQris: (payload: { kkId: string; tagihanIds: string[] }) =>
    request<QrisResult>(`${BASE}/qris`, withJson("POST", payload)),

  submitManual: (payload: ManualPaymentPayload) =>
    request<Payment>(BASE, withJson("POST", payload)),

  verify: (id: string, payload: { keputusan: VerifyDecision; catatanVerifikasi?: string }) =>
    request<unknown>(`${BASE}/${encodeURIComponent(id)}/verify`, withJson("PATCH", payload)),

  sync: (id: string) =>
    request<{
      orderId: string;
      synced: boolean;
      outcome: string;
      transactionStatus: string;
      statusMessage?: string;
    }>(`${BASE}/${encodeURIComponent(id)}/sync`, { method: "POST" }),

  uploadProof: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<{ id: string }>(BERKAS_API, { method: "POST", body: form });
  },
};