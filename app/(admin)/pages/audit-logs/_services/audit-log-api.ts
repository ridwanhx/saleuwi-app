import type { AuditLog, AuditLogMeta, AuditLogQuery } from "../_types/audit-log";
import { endOfDayISO, startOfDayISO } from "../_utils/audit-log-formatters";

const BASE = "/api/audit-logs";

export type AuditLogListResult = {
  ok: boolean;
  message?: string;
  data?: AuditLog[];
  meta?: AuditLogMeta;
};

export const auditLogApi = {
  async list(query: AuditLogQuery, signal?: AbortSignal): Promise<AuditLogListResult> {
    const params = new URLSearchParams({
      page: String(query.page),
      pageSize: String(query.pageSize),
    });
    const optional = {
      search: query.search.trim(),
      dateFrom: startOfDayISO(query.dateFrom),
      dateTo: endOfDayISO(query.dateTo),
    };
    Object.entries(optional).forEach(([key, value]) => value && params.set(key, value));

    const res = await fetch(`${BASE}?${params}`, { signal });
    const body = await res.json().catch(() => null);
    return {
      ok: res.ok && Boolean(body?.status),
      message: body?.message,
      data: body?.data,
      meta: body?.meta,
    };
  },
};
