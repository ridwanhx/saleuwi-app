import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Plus, RefreshCcw } from "lucide-react";

type UserListHeaderProps = {
  loading: boolean;
  canCreate?: boolean;
  onRefresh: () => void;
  onCreate: () => void;
};

export function UserListHeader({ loading, onRefresh, onCreate }: UserListHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <PageHeader
        title="Manajemen User"
        description="Kelola data akun pengguna berdasarkan NIK, email, atau nomor HP."
      />

      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={onRefresh} disabled={loading}>
          <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
          Refresh
        </Button>
        <Button onClick={onCreate}>
          <Plus className="h-4 w-4" />
          Create User
        </Button>
      </div>
    </div>
  );
}
