"use client";

interface UserRolePaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function UserRolePagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
}: UserRolePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-neutral-600">
      <span>
        Menampilkan {start}-{end} dari {totalItems} data
      </span>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded border px-3 py-1 text-xs font-medium hover:bg-neutral-50 disabled:opacity-50"
        >
          Sebelumnya
        </button>
        <span className="text-xs font-medium">
          Halaman {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded border px-3 py-1 text-xs font-medium hover:bg-neutral-50 disabled:opacity-50"
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
}