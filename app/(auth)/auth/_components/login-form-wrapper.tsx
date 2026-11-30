"use client";

import { useSearchParams } from "next/navigation";
import { LoginForm } from "./login-form";
import { AUTH_ROUTES } from "../_constants/auth";
import { safeNextPath } from "../_utils/safe-redirect";

export function LoginFormWrapper() {
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered") === "1";
  const next = searchParams.get("next") ?? undefined;

  return (
    <LoginForm
      registered={registered}
      redirectTo={safeNextPath(next, AUTH_ROUTES.afterLogin)}
    />
  );
}