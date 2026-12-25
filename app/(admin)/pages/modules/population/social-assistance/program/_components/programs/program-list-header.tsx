"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Plus, RefreshCcw } from "lucide-react";

type ProgramListHeaderProps = {
  loading: boolean;
  canCreate: boolean;
  onRefresh: () => void;
  onCreate: () => void;
};

export function ProgramListHeader({ loading, canCreate, onRefresh, onCreate }: ProgramListHeaderProps) {

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <PageHeader
        title="Program Bansos"
        description="Kelola daftar program bantuan sosial yang tersedia untuk didaftarkan ke warga."
      />

      <div className="flex flex-wrap sm:justify-end items-center gap-2">
        <Button variant="outline" onClick={onRefresh} disabled={loading}>
          <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
          Refresh
        </Button>
        {canCreate && (
          <Button onClick={onCreate}>
            <Plus className="h-4 w-4" />
            Tambah Program
          </Button>
        )}
      </div>
    </div>
  );
}
