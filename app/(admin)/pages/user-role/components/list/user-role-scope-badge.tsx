import type { LevelScope } from "@/app/generated/prisma/client";
import { Badge } from "@/components/ui/badge";
import { formatLevelScope } from "../../_utils/user-role-formatters";

export function UserRoleScopeBadge({ scope }: { scope: LevelScope }) {
  return <Badge variant="info">{formatLevelScope(scope)}</Badge>;
}
