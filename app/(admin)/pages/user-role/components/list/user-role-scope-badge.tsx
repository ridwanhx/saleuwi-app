import { LevelScope } from "@/app/generated/prisma/client";
import { formatLevelScope } from "../../_utils/user-role-formatters";

interface UserRoleScopeBadgeProps {
  scope: LevelScope;
}

const SCOPE_CLASS_MAP: Record<LevelScope, string> = {
  RW: "border-blue-200 bg-blue-50 text-blue-700",
  RT: "border-amber-200 bg-amber-50 text-amber-700",
  SELF: "border-neutral-200 bg-neutral-100 text-neutral-700",
};

export function UserRoleScopeBadge({ scope }: UserRoleScopeBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${SCOPE_CLASS_MAP[scope]}`}
    >
      {formatLevelScope(scope)}
    </span>
  );
}