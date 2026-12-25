import { EmptyState } from "@/components/ui/empty-state";
import { Landmark } from "lucide-react";
import type { Program } from "../../_types/social-assistance";
import { ProgramTableRow } from "./program-table-row";

const TH = "px-4 py-3 text-left font-medium text-muted-foreground";

type ProgramTableProps = {
  programs: Program[];
  loading: boolean;
  hasActiveFilter: boolean;
  canManage: boolean;
  onViewOne: (program: Program) => void;
  onEditOne: (program: Program) => void;
  onResetFilters: () => void;
};

export function ProgramTable({
  programs,
  loading,
  hasActiveFilter,
  canManage,
  onViewOne,
  onEditOne,
  onResetFilters,
}: ProgramTableProps) {
  if (loading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Memuat data program bansos...</div>;
  }

  if (programs.length === 0) {
    return (
      <EmptyState
        className="m-4"
        icon={<Landmark className="h-8 w-8" />}
        title="Program bansos tidak ditemukan"
        description={
          hasActiveFilter
            ? "Coba ubah kata kunci pencarian."
            : "Belum ada program bansos yang terdaftar."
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
            <th className={TH}>Program</th>
            <th className={TH}>Penyelenggara</th>
            <th className="px-4 py-3 text-center font-medium text-muted-foreground">Penerima</th>
            <th className={TH}>Status</th>
            <th className="py-3 pr-4 text-right font-medium text-muted-foreground">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {programs.map((program) => (
            <ProgramTableRow
              key={program.id}
              program={program}
              canManage={canManage}
              onView={onViewOne}
              onEdit={onEditOne}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}