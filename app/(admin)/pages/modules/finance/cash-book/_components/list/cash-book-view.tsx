"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GradientCard } from "@/components/ui/gradient-card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  FileDown,
  FileSpreadsheet,
  Landmark,
  Plus,
  RefreshCcw,
  Search,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProofPreview } from "../../../payments/_components/shared/proof-preview";
import { BERKAS_API } from "../../../payments/_constants/payment";
import { useCashBook } from "../../_hooks/use-cash-book";
import type { Arah, CashEntry, RtOption } from "../../_types/cash-book";
import { formatRupiah, toDateInput, withRunningBalance } from "../../_utils/cash-book-utils";
import { CreateTransactionModal } from "../modals/create-transaction-modal";
import { ReverseTransactionModal } from "../modals/reverse-transaction-modal";
import { CashBookTable } from "./cash-book-table";

export function CashBookView({ rtOptions, canManage }: { rtOptions: RtOption[]; canManage: boolean }) {
  const [rtId, setRtId] = useState(rtOptions[0]?.id ?? "");
  const [startDate, setStartDate] = useState(() => toDateInput(new Date()).slice(0, 8) + "01");
  const [endDate, setEndDate] = useState(() => toDateInput(new Date()));
  const [query, setQuery] = useState("");
  const [arah, setArah] = useState<Arah | "ALL">("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [reversing, setReversing] = useState<CashEntry | null>(null);
  const [previewing, setPreviewing] = useState<CashEntry | null>(null);

  const { book, loading, banner, setBanner, refresh } = useCashBook(rtId, startDate, endDate);

  const keyword = query.trim().toLowerCase();
  const entries = withRunningBalance(book?.mutasi ?? [], book?.saldoAwal ?? 0)
    .reverse()
    .filter(
      (e) =>
        (arah === "ALL" || e.kategori.arah === arah) &&
        `${e.deskripsi} ${e.pihakTerkait ?? ""} ${e.kategori.nama}`.toLowerCase().includes(keyword),
    );

  const money = (value?: number) => (loading || value === undefined ? "-" : formatRupiah(value));
  const stats = [
    { title: "Saldo Awal", value: money(book?.saldoAwal), icon: <Landmark className="h-4 w-4" />, variant: "info" as const },
    { title: "Pemasukan", value: money(book?.totalMasuk), icon: <ArrowDownCircle className="h-4 w-4" />, variant: "success" as const },
    { title: "Pengeluaran", value: money(book?.totalKeluar), icon: <ArrowUpCircle className="h-4 w-4" />, variant: "warning" as const },
    { title: "Saldo Akhir", value: money(book?.saldoAkhir), icon: <Wallet className="h-4 w-4" />, variant: "primary" as const },
  ];

  const handleSaved = (text: string) => {
    setIsCreateOpen(false);
    setReversing(null);
    setBanner({ type: "success", text });
    refresh();
  };

  const previewHref = previewing?.berkasId
    ? `${BERKAS_API}/${encodeURIComponent(previewing.berkasId)}`
    : null;

  const exportQuery =
    rtId && startDate && endDate
      ? new URLSearchParams({ rtId, startDate, endDate }).toString()
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <PageHeader title="Buku Kas" description="Saldo awal, mutasi masuk/keluar, dan saldo akhir per periode." />
        <div className="flex flex-wrap items-center gap-2">
          {exportQuery && (
            <>
              <Button variant="outline" disabled={loading}>
                <Link
                  href={`/api/finance/cash-book/export/csv?${exportQuery}`}
                  prefetch={false}
                  className="inline-flex items-center gap-2"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  Export CSV
                </Link>
              </Button>
              <Button variant="outline" disabled={loading}>
                <Link
                  href={`/api/finance/cash-book/export/pdf?${exportQuery}`}
                  prefetch={false}
                  className="inline-flex items-center gap-2"
                >
                  <FileDown className="h-4 w-4" />
                  Export PDF
                </Link>
              </Button>
            </>
          )}
          <Button variant="outline" onClick={refresh} disabled={loading}>
            <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
            Refresh
          </Button>
          {canManage && (
            <Button onClick={() => setIsCreateOpen(true)} disabled={!rtId}>
              <Plus className="h-4 w-4" />
              Catat Transaksi
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <GradientCard key={stat.title} {...stat} />
        ))}
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
            <div className="lg:w-64">
              <Input
                icon={<Search className="h-4 w-4" />}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari uraian..."
              />
            </div>
            {rtOptions.length > 1 && (
              <Select aria-label="Pilih RT" value={rtId} onChange={(e) => setRtId(e.target.value)}>
                {rtOptions.map((rt) => (
                  <option key={rt.id} value={rt.id}>{rt.label}</option>
                ))}
              </Select>
            )}
            <Input type="date" aria-label="Tanggal mulai" value={startDate} max={endDate} onChange={(e) => setStartDate(e.target.value)} />
            <Input type="date" aria-label="Tanggal akhir" value={endDate} min={startDate} onChange={(e) => setEndDate(e.target.value)} />
            <Select aria-label="Filter arah" value={arah} onChange={(e) => setArah(e.target.value as Arah | "ALL")}>
              <option value="ALL">Semua mutasi</option>
              <option value="MASUK">Pemasukan</option>
              <option value="KELUAR">Pengeluaran</option>
            </Select>
          </div>

          {banner && (
            <div
              role={banner.type === "success" ? "status" : "alert"}
              className={cn(
                "flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm animate-fade-in",
                banner.type === "success"
                  ? "border-success/30 bg-success/5 text-success"
                  : "border-destructive/30 bg-destructive/5 text-destructive",
              )}
            >
              {banner.text}
              <button type="button" onClick={() => setBanner(null)} aria-label="Tutup">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </CardContent>

        <CardContent className="p-0">
          <CashBookTable
            entries={entries}
            loading={loading}
            canManage={canManage}
            isSearching={Boolean(keyword)}
            onReverse={setReversing}
            onPreviewProof={setPreviewing}
          />
        </CardContent>
      </Card>

      {isCreateOpen && (
        <CreateTransactionModal
          rtId={rtId}
          onClose={() => setIsCreateOpen(false)}
          onSuccess={() => handleSaved("Transaksi kas berhasil dicatat.")}
        />
      )}
      {reversing && (
        <ReverseTransactionModal
          entry={reversing}
          onClose={() => setReversing(null)}
          onSuccess={() => handleSaved("Transaksi pembalik berhasil dicatat.")}
        />
      )}
      {previewing && previewHref && (
        <Modal
          open
          onClose={() => setPreviewing(null)}
          title="Nota / Bukti Transaksi"
          description={previewing.deskripsi}
          footer={
            <Button type="button" variant="outline" onClick={() => setPreviewing(null)}>
              Tutup
            </Button>
          }
        >
          <ProofPreview
            src={previewHref}
            href={previewHref}
            fileName={previewing.berkas?.namaAsli ?? "Bukti transaksi"}
            mimeType={previewing.berkas?.mimeType}
            maxHeightClass="max-h-96"
          />
        </Modal>
      )}
    </div>
  );
}