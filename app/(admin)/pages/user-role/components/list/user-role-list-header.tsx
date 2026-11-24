"use client";

import { Button } from "@/components/ui";

interface UserRoleListHeaderProps {
  userId: string;
  onUserIdChange: (value: string) => void;
  onOpenAssignModal?: () => void;
}

export function UserRoleListHeader({
  userId,
  onUserIdChange,
  onOpenAssignModal,
}: UserRoleListHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold">Manajemen Role & Scope Wilayah</h1>
        <p className="text-sm text-neutral-500">
          Kelola penugasan role, scope wilayah RW/RT, dan masa berlaku user.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={userId}
          onChange={(e) => onUserIdChange(e.target.value)}
          placeholder="User ID (UUID)"
          className="w-72 rounded-md border px-3 py-1.5 text-sm"
        />

        {onOpenAssignModal && (
          <Button
            type="button"
            onClick={onOpenAssignModal}
          >
            Assign
          </Button>
        )}
      </div>
    </div>
  );
}