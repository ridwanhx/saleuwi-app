import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { AuditLogMeta } from "../../_types/audit-log";

type AuditLogPaginationProps = {
  meta: AuditLogMeta;
  onPageChange: (nextPage: number) => void;
};

/** Prev/next saja: jumlah halaman log bisa sangat besar, jadi nomor halaman tidak di-render. */
export function AuditLogPagination({ meta, onPageChange }: AuditLogPaginationProps) {
  const { page, pageSize, total, totalPages } = meta;
  if (total === 0) return null;

  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-5 py-3 sm:flex-row">
      <p className="text-sm text-muted-foreground">
        Menampilkan <span className="font-medium text-foreground">{startItem}</span>–
        <span className="font-medium text-foreground">{endItem}</span> dari{" "}
        <span className="font-medium text-foreground">{total}</span> data
      </p>

      <div className="flex items-center gap-2">
        <Button
          size="icon-sm"
          variant="outline"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm text-muted-foreground">
          Halaman {page} / {totalPages}
        </span>
        <Button
          size="icon-sm"
          variant="outline"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
