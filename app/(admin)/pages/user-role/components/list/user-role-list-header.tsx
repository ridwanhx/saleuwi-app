import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Plus, RefreshCcw } from "lucide-react";

type UserRoleListHeaderProps = {
  loading: boolean;
  canManage?: boolean;
  onRefresh: () => void;
  onAssign?: () => void;
};

export function UserRoleListHeader({
  loading,
  canManage = false,
  onRefresh,
  onAssign,
}: UserRoleListHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <PageHeader
        title="Manajemen Role & Scope Wilayah"
        description="Kelola penugasan role, scope wilayah RW/RT, dan masa berlaku user."
      />

      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={onRefresh} disabled={loading}>
          <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
          Refresh
        </Button>
        {canManage && onAssign && (
          <Button onClick={onAssign}>
            <Plus className="h-4 w-4" />
            Assign Role
          </Button>
        )}
      </div>
    </div>
  );
}