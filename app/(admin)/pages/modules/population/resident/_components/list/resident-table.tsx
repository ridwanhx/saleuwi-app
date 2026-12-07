"use client";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, Home, Users } from "lucide-react";
import { Fragment, useState } from "react";
import type { Resident, ResidentKkGroup } from "../../_types/resident";
import { ResidentTableRow } from "./resident-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";
const COLUMNS = ["Kepala Keluarga / Warga", "No. KK / NIK", "Wilayah / Tgl. Lahir", "Anggota / Hubungan", "Status"];

type ResidentTableProps = {
  groups: ResidentKkGroup[];
  loading: boolean;
  hasActiveFilter: boolean;
  onEditOne: (resident: Resident) => void;
  onChangeStatusOne: (resident: Resident) => void;
  onResetFilters: () => void;
};

export function ResidentTable({
  groups,
  loading,
  hasActiveFilter,
  onEditOne,
  onChangeStatusOne,
  onResetFilters,
}: ResidentTableProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [collapsedOnFilterIds, setCollapsedOnFilterIds] = useState<Set<string>>(new Set());

  const toggleExpand = (kkId: string) => {
    if (hasActiveFilter) {
      setCollapsedOnFilterIds((prev) => {
        const next = new Set(prev);
        if (next.has(kkId)) next.delete(kkId);
        else next.add(kkId);
        return next;
      });
      return;
    }

    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(kkId)) next.delete(kkId);
      else next.add(kkId);
      return next;
    });
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Memuat data warga...</div>;
  }

  if (groups.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<Users className="h-8 w-8" />}
        title="Data warga tidak ditemukan"
        description={
          hasActiveFilter
            ? "Coba ubah kata kunci pencarian atau filter status."
            : "Belum ada keluarga atau warga yang terdaftar."
        }
        action={hasActiveFilter ? { label: "Reset filter", onClick: onResetFilters } : undefined}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            {COLUMNS.map((column) => (
              <th key={column} className={TH}>
                {column}
              </th>
            ))}
            <th className="py-3 pr-4 text-right font-medium text-muted-foreground">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => {
            const isExpanded = hasActiveFilter
              ? !collapsedOnFilterIds.has(group.kkId)
              : expandedIds.has(group.kkId);

            return (
              <Fragment key={group.kkId}>
                {/* Baris Induk: Unit Kartu Keluarga */}
                <tr
                  onClick={() => toggleExpand(group.kkId)}
                  className={cn(
                    "cursor-pointer border-b border-border transition-colors hover:bg-muted/50",
                    isExpanded && "bg-muted/30",
                  )}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted">
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </span>
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-indigo-500 to-violet-600 text-white">
                        <Home className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "truncate font-semibold",
                            !group.kepalaKeluarga && "italic text-muted-foreground",
                          )}
                        >
                          {group.kepalaKeluarga?.namaLengkap ?? "Belum ada kepala keluarga"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {group.alamatJalan} No. {group.nomorRumah}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="font-mono text-xs">{group.noKk}</span>
                      <span className="text-[11px] text-muted-foreground">No. KK</span>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                    RT {String(group.rt.nomor).padStart(2, "0")}
                    {group.rt.nama ? ` · ${group.rt.nama}` : ""}
                  </td>

                  <td className="px-4 py-3">
                    <Badge variant="secondary" className="gap-1 font-normal">
                      <Users className="h-3 w-3" />
                      {group.jumlahAnggota} anggota
                    </Badge>
                  </td>

                  <td className="px-4 py-3">
                    <Badge variant={group.statusKk === "AKTIF" ? "success" : "secondary"}>
                      {group.statusKk === "AKTIF" ? "KK Aktif" : "KK Nonaktif"}
                    </Badge>
                  </td>

                  <td className="px-4 py-3 text-right">
                    <span className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground">
                      {isExpanded ? "Tutup" : "Lihat Anggota"}
                    </span>
                  </td>
                </tr>

                {/* Sub-baris: Anggota Keluarga */}
                {isExpanded &&
                  (group.anggota.length > 0 ? (
                    group.anggota.map((resident) => (
                      <ResidentTableRow
                        key={resident.id}
                        resident={resident}
                        nested
                        onEdit={onEditOne}
                        onChangeStatus={onChangeStatusOne}
                      />
                    ))
                  ) : (
                    <tr className="border-b border-border bg-muted/20">
                      <td colSpan={6} className="py-3 pl-16 pr-4 text-xs italic text-muted-foreground">
                        Belum ada anggota keluarga pada Kartu Keluarga ini.
                      </td>
                    </tr>
                  ))}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}