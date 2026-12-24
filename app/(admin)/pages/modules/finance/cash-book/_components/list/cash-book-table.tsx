import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { BookOpen, Paperclip, Undo2 } from "lucide-react";
import type { CashEntry } from "../../_types/cash-book";
import { formatDate, formatRupiah } from "../../_utils/cash-book-utils";

const TH = "px-4 py-3 font-medium text-muted-foreground";
const NUM = "whitespace-nowrap px-4 py-3 text-right tabular-nums";

type CashBookTableProps = {
  entries: (CashEntry & { saldo: number })[];
  loading: boolean;
  canManage: boolean;
  onReverse: (entry: CashEntry) => void;
  onPreviewProof: (entry: CashEntry) => void;
};

export function CashBookTable({
  entries,
  loading,
  canManage,
  onReverse,
  onPreviewProof,
}: CashBookTableProps) {
  if (loading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Memuat buku kas...</div>;
  }

  if (entries.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<BookOpen className="h-8 w-8" />}
        title="Tidak ada transaksi"
        description="Belum ada transaksi yang cocok dengan periode atau filter ini."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className={cn(TH, "text-left")}>Tanggal</th>
            <th className={cn(TH, "text-left")}>Uraian</th>
            <th className={cn(TH, "text-left")}>Kategori</th>
            <th className={cn(TH, "text-right")}>Masuk</th>
            <th className={cn(TH, "text-right")}>Keluar</th>
            <th className={cn(TH, "text-right")}>Saldo</th>
            <th className={cn(TH, "text-center")}>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const isIn = entry.kategori.arah === "MASUK";
            const reversed = entry.sudahDikoreksi;
            const canReverse = canManage && !reversed && !entry.koreksiDariId;

            return (
              <tr key={entry.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                <td className="whitespace-nowrap px-4 py-3 text-xs">{formatDate(entry.tanggal)}</td>
                <td className="min-w-56 px-4 py-3">
                  <p className="font-medium">{entry.deskripsi}</p>
                  <p className="text-xs text-muted-foreground">
                    {[
                      entry.pihakTerkait,
                      entry.pembayaranId && "Otomatis dari pembayaran",
                      reversed && "Sudah dikoreksi",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </td>
                <td className="px-4 py-3 text-xs">{entry.kategori.nama}</td>
                <td className={cn(NUM, "text-success")}>{isIn ? formatRupiah(entry.nominal) : "-"}</td>
                <td className={cn(NUM, "text-destructive")}>{isIn ? "-" : formatRupiah(entry.nominal)}</td>
                <td className={cn(NUM, "font-medium")}>{formatRupiah(entry.saldo)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-1">
                    {entry.berkasId && (
                      <button
                        type="button"
                        onClick={() => onPreviewProof(entry)}
                        aria-label={`Lihat nota ${entry.deskripsi}`}
                        title="Lihat nota / bukti"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <Paperclip className="h-4 w-4" />
                      </button>
                    )}
                    {canReverse && (
                      <button
                        type="button"
                        onClick={() => onReverse(entry)}
                        aria-label={`Koreksi ${entry.deskripsi}`}
                        title="Buat transaksi pembalik"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Undo2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}