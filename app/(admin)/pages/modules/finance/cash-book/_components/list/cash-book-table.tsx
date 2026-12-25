"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Paperclip,
  Undo2
} from "lucide-react";
import { useState } from "react";
import type { CashEntry } from "../../_types/cash-book";
import { formatDate, formatRupiah, toDateInput } from "../../_utils/cash-book-utils";

const TH = "px-4 py-3 font-medium text-muted-foreground";
const NUM = "whitespace-nowrap px-4 py-3 text-right tabular-nums";

type CashRow = CashEntry & { saldo: number };

type MonthGroup = {
  key: string; // YYYY-MM
  year: string; // YYYY
  label: string; // contoh: "Desember 2026"
  isCurrent: boolean;
  totalMasuk: number;
  totalKeluar: number;
  saldoAkhir: number;
  entries: CashRow[];
};

type YearGroup = {
  year: string; // YYYY
  isCurrent: boolean;
  totalCount: number;
  totalMasuk: number;
  totalKeluar: number;
  saldoAkhir: number;
  months: MonthGroup[];
};

function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return monthKey;
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

function groupByYearAndMonth(entries: CashRow[], currentMonthKey: string): YearGroup[] {
  const currentYear = currentMonthKey.slice(0, 4);
  const yearMap = new Map<string, { year: string; monthMap: Map<string, MonthGroup> }>();

  for (const entry of entries) {
    const monthKey = entry.tanggal.slice(0, 7);
    const year = monthKey.slice(0, 4);

    let yearBucket = yearMap.get(year);
    if (!yearBucket) {
      yearBucket = { year, monthMap: new Map() };
      yearMap.set(year, yearBucket);
    }

    let monthGroup = yearBucket.monthMap.get(monthKey);
    if (!monthGroup) {
      monthGroup = {
        key: monthKey,
        year,
        label: formatMonthLabel(monthKey),
        isCurrent: monthKey === currentMonthKey,
        totalMasuk: 0,
        totalKeluar: 0,
        // entries sudah urut terbaru -> terlama, jadi item pertama = saldo akhir bulan tsb
        saldoAkhir: entry.saldo,
        entries: [],
      };
      yearBucket.monthMap.set(monthKey, monthGroup);
    }

    monthGroup.entries.push(entry);
    if (entry.kategori.arah === "MASUK") monthGroup.totalMasuk += entry.nominal;
    else monthGroup.totalKeluar += entry.nominal;
  }

  return Array.from(yearMap.values())
    .sort((a, b) => b.year.localeCompare(a.year))
    .map(({ year, monthMap }) => {
      const months = Array.from(monthMap.values()).sort((a, b) => b.key.localeCompare(a.key));
      return {
        year,
        isCurrent: year === currentYear,
        totalCount: months.reduce((sum, m) => sum + m.entries.length, 0),
        totalMasuk: months.reduce((sum, m) => sum + m.totalMasuk, 0),
        totalKeluar: months.reduce((sum, m) => sum + m.totalKeluar, 0),
        // months sudah urut terbaru -> terlama, jadi bulan pertama = saldo akhir tahun tsb
        saldoAkhir: months[0]?.saldoAkhir ?? 0,
        months,
      };
    });
}

type CashBookTableProps = {
  entries: CashRow[];
  loading: boolean;
  canManage: boolean;
  isSearching?: boolean;
  onReverse: (entry: CashEntry) => void;
  onPreviewProof: (entry: CashEntry) => void;
};

export function CashBookTable({
  entries,
  loading,
  canManage,
  isSearching = false,
  onReverse,
  onPreviewProof,
}: CashBookTableProps) {
  const [currentMonthKey] = useState(() => toDateInput(new Date()).slice(0, 7));
  const [openYears, setOpenYears] = useState<Record<string, boolean>>({});
  const [openMonths, setOpenMonths] = useState<Record<string, boolean>>({});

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

  const years = groupByYearAndMonth(entries, currentMonthKey);

  const isYearExpanded = (group: YearGroup) => {
    if (isSearching) return true;
    if (openYears[group.year] !== undefined) return openYears[group.year];
    return group.isCurrent;
  };

  const isMonthExpanded = (group: MonthGroup) => {
    if (isSearching) return true;
    if (openMonths[group.key] !== undefined) return openMonths[group.key];
    return group.isCurrent;
  };

  const toggleYear = (group: YearGroup) => {
    setOpenYears((prev) => ({
      ...prev,
      [group.year]: !isYearExpanded(group),
    }));
  };

  const toggleMonth = (group: MonthGroup) => {
    setOpenMonths((prev) => ({
      ...prev,
      [group.key]: !isMonthExpanded(group),
    }));
  };

  const renderMonth = (month: MonthGroup, nested = false) => {
    const expanded = isMonthExpanded(month);

    return (
      <div key={month.key}>
        <button
          type="button"
          onClick={() => toggleMonth(month)}
          className={cn(
            "flex w-full cursor-pointer flex-col gap-2 bg-muted/40 py-3 pr-4 text-left transition-colors hover:bg-muted/70 sm:flex-row sm:items-center sm:justify-between",
            nested ? "pl-8" : "pl-4",
          )}
        >
          <div className="flex items-center gap-2">
            {expanded ? (
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
            <span className="font-semibold">{month.label}</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[11px] font-medium",
                month.isCurrent
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {month.isCurrent ? "Periode berjalan" : "Arsip"}
            </span>
            <span className="text-xs text-muted-foreground">
              {month.entries.length} transaksi
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums">
            <span className="text-success">Masuk: {formatRupiah(month.totalMasuk)}</span>
            <span className="text-destructive">Keluar: {formatRupiah(month.totalKeluar)}</span>
            <span className="font-medium text-foreground">
              Saldo: {formatRupiah(month.saldoAkhir)}
            </span>
          </div>
        </button>

        {expanded && (
          <div className="overflow-x-auto">
            <table className="data-table w-full text-sm">
              <thead>
                <tr className="border-y border-border bg-muted/20">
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
                {month.entries.map((entry) => {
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
                      <td className={NUM}>
                        {isIn ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
                            <ArrowDown className="h-3 w-3 shrink-0" />
                            {formatRupiah(entry.nominal)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className={NUM}>
                        {isIn ? (
                          <span className="text-muted-foreground">-</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-medium text-destructive">
                            <ArrowUp className="h-3 w-3 shrink-0" />
                            {formatRupiah(entry.nominal)}
                          </span>
                        )}
                      </td>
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
        )}
      </div>
    );
  };

  return (
    <div className="divide-y divide-border">
      {years.map((yearGroup) => {
        // Tahun berjalan langsung tampil per bulan tanpa pembungkus ekstra
        if (yearGroup.isCurrent) {
          return (
            <div key={yearGroup.year} className="divide-y divide-border">
              {yearGroup.months.map((month) => renderMonth(month, false))}
            </div>
          );
        }

        const expanded = isYearExpanded(yearGroup);

        return (
          <div key={yearGroup.year}>
            <button
              type="button"
              onClick={() => toggleYear(yearGroup)}
              className="flex w-full cursor-pointer flex-col gap-2 bg-muted/70 px-4 py-3.5 text-left transition-colors hover:bg-muted sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-2">
                {expanded ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                )}
                <span className="font-bold">Arsip {yearGroup.year}</span>
                <span className="rounded-full bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                  {yearGroup.months.length} bulan · {yearGroup.totalCount} transaksi
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums">
                <span className="text-success">Masuk: {formatRupiah(yearGroup.totalMasuk)}</span>
                <span className="text-destructive">Keluar: {formatRupiah(yearGroup.totalKeluar)}</span>
                <span className="font-semibold text-foreground">
                  Saldo: {formatRupiah(yearGroup.saldoAkhir)}
                </span>
              </div>
            </button>

            {expanded && (
              <div className="divide-y divide-border border-t border-border">
                {yearGroup.months.map((month) => renderMonth(month, true))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}