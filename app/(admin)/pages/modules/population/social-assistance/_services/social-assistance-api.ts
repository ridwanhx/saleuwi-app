import type {
  FamilyCardOption,
  PageMeta,
  Program,
  ProgramPayload,
  Recipient,
  RecipientPayload,
  RecipientQuery,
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

function toQueryString(params: Record<string, string | number | undefined>) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") qs.set(key, String(value));
  }
  return qs.toString();
}

export const programApi = {
  list: () => request<Program[]>(`${BASE}/programs`),
  create: (payload: ProgramPayload) =>
    request<Program>(`${BASE}/programs`, withJson("POST", payload)),
  update: (id: string, payload: Partial<ProgramPayload>) =>
    request<Program>(byId("programs", id), withJson("PATCH", payload)),
};

export const recipientApi = {
  list: (query: RecipientQuery) =>
    request<Recipient[]>(`${BASE}/recipients?${toQueryString(query)}`),
  create: (payload: RecipientPayload) =>
    request<Recipient>(`${BASE}/recipients`, withJson("POST", payload)),
  update: (id: string, payload: Partial<RecipientPayload>) =>
    request<Recipient>(byId("recipients", id), withJson("PATCH", payload)),
};

export const familyCardApi = {
  listActive: () =>
    request<FamilyCardOption[]>("/api/civil-registry?status=AKTIF&pageSize=100"),
};

export type UploadedAttachment = {
  id: string;
  namaAsli: string;
  mimeType: string;
  ukuranBytes: number;
};

export const attachmentApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request<UploadedAttachment>("/api/attachments", {
      method: "POST",
      body: formData,
    });
  },
};