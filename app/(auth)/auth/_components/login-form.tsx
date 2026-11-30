"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AUTH_ROUTES } from "../_constants/auth";
import { authApi } from "../_services/auth-api";
import { validateLoginForm } from "../_utils/auth-form";
import { FormMessage } from "./form-message";

type LoginFormProps = {
  /** true bila pengguna baru saja mendaftar (dari ?registered=1). */
  registered?: boolean;
  /** Tujuan setelah login berhasil (sudah divalidasi oleh halaman, lihat safeNextPath). */
  redirectTo?: string;
};

export function LoginForm({ registered = false, redirectTo = AUTH_ROUTES.afterLogin }: LoginFormProps) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return; // cegah kirim ganda
    setError(null);

    const invalid = validateLoginForm(identifier, password);
    if (invalid) {
      setError(invalid);
      return;
    }

    setSubmitting(true);
    try {
      const result = await authApi.login({ identifier: identifier.trim(), password });
      if (!result.ok) {
        setError(result.message || "Gagal masuk. Silakan coba lagi.");
        return;
      }
      router.replace(redirectTo);
      router.refresh(); // muat ulang server component agar membaca cookie sesi yang baru
    } catch (err) {
      console.error("Gagal login:", err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {registered && <FormMessage type="success" message="Akun berhasil dibuat. Silakan masuk." />}
      <FormMessage type="error" message={error} />
      <Input
        id="login-identifier"
        label="NIK / Email / No. HP"
        type="text"
        autoComplete="username"
        placeholder="Masukkan NIK, email, atau no. HP"
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
        disabled={submitting}
      />
      <Input
        id="login-password"
        label="Password"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={submitting}
      />
      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? "Memproses..." : "Masuk"}
      </Button>
    </form>
  );
}
