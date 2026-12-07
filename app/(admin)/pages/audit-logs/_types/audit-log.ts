export type AuditLog = {
  id: string;
  aksi: string;
  entitas: string;
  entitasId: string | null;
  ringkasan: string | null;
  dataLama: unknown;
  dataBaru: unknown;
  actorRole: string | null;
  ipAddress: string | null;
  createdAt: string;
  actor: { id: string; nama: string } | null;
  rw: { id: string; kode: string; nama: string } | null;
  rt: { id: string; nomor: string | number; nama: string | null } | null;
};

export type AuditLogMeta = {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

/** Nilai filter di UI; tanggal berformat YYYY-MM-DD (native <input type="date">). */
export type AuditLogFilters = {
  search: string;
  dateFrom: string;
  dateTo: string;
};

export type AuditLogQuery = AuditLogFilters & { page: number; pageSize: number };
