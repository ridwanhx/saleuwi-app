import type { AuditLogFilters, AuditLogMeta } from "../_types/audit-log";

export const AUDIT_LOG_PAGE_SIZE = 10;
export const SEARCH_DEBOUNCE_MS = 400;

export const EMPTY_FILTERS: AuditLogFilters = { search: "", dateFrom: "", dateTo: "" };

export const EMPTY_META: AuditLogMeta = {
  total: 0,
  page: 1,
  pageSize: AUDIT_LOG_PAGE_SIZE,
  totalPages: 0,
};
