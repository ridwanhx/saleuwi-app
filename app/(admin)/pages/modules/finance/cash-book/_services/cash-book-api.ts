import { BERKAS_API } from "../../payments/_constants/payment";
import type { Arah, CashBook, Category, TransactionPayload } from "../_types/cash-book";

const BASE = "/api/finance/cash-book";

export type ApiResult<T> = { ok: boolean; message?: string; data?: T };

async function request<T>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, init);
    const body = await res.json().catch(() => null);
    return { ok: res.ok && Boolean(body?.status), message: body?.message, data: body?.data };
  } catch (error) {
    console.error(url, error);
    return { ok: false, message: "Terjadi kesalahan jaringan. Silakan coba lagi." };
  }
}

const postJson = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const cashBookApi = {
  get: (rtId: string, startDate: string, endDate: string) =>
    request<CashBook>(`${BASE}?${new URLSearchParams({ rtId, startDate, endDate })}`),
  createCategory: (payload: { rtId: string; nama: string; arah: Arah }) =>
  request<Category>("/api/finance/transaction-categories", postJson(payload)),
  categories: (rtId: string) =>
    request<Category[]>(`/api/finance/transaction-categories?${new URLSearchParams({ rtId })}`),
  create: (payload: TransactionPayload) => request<unknown>(BASE, postJson(payload)),
  reverse: (id: string, alasan: string) =>
    request<unknown>(`${BASE}/${encodeURIComponent(id)}/reverse`, postJson({ alasan })),
  uploadProof: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<{ id: string }>(BERKAS_API, { method: "POST", body: form });
  },
};