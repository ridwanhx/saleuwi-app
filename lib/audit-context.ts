import type { SessionRole, SessionUser } from "@/lib/authorize";

export interface AuditContext {
  actorId?: string | null;
  actorRole?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export function extractAuditContext(
  req: Request,
  user: SessionUser,
  matchedRoles?: SessionRole[]
): AuditContext {
  const forwardedFor = req.headers.get("x-forwarded-for");
  const ipAddress =
    forwardedFor?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    null;

  return {
    actorId: user.id,
    actorRole: matchedRoles?.[0]?.kode ?? user.roles[0]?.kode ?? null,
    ipAddress,
    userAgent: req.headers.get("user-agent") ?? null,
  };
}