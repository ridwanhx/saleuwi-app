"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AUTH_ROUTES } from "../_constants/auth";
import { authApi } from "../_services/auth-api";
import type { RegisterFormValues } from "../_types/auth";
import { toRegisterPayload, validateRegisterForm } from "../_utils/auth-form";
import { FormMessage } from "./form-message";

const EMPTY_FORM: RegisterFormValues = {
  nik: "",
  tanggalLahir: "",
  email: "",
  noHp: "",
  password: "",
  confirmPassword: "",
};

export function RegisterForm() {
  const router = useRouter();
  const [values, setValues] = useState<RegisterFormValues>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setField = (key: keyof RegisterFormValues, value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return; // cegah kirim ganda
    setError(null);

    const invalid = validateRegisterForm(values);
    if (invalid) {
      setError(invalid);
      return;
    }

    setSubmitting(true);
    try {
      const result = await authApi.register(toRegisterPayload(values));
      if (!result.ok) {
        setError(result.message || "Gagal membuat akun. Silakan coba lagi.");
        return;
      }
      router.push(`${AUTH_ROUTES.login}?registered=1`);
    } catch (err) {
      console.error("Gagal registrasi:", err);
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormMessage type="error" message={error} />
      <Input
        id="register-nik"
        label="NIK"
        type="text"
        inputMode="numeric"
        maxLength={16}
        placeholder="16 digit sesuai KK/KTP"
        value={values.nik}
        onChange={(e) => setField("nik", e.target.value)}
        disabled={submitting}
      />
      <Input
        id="register-tanggal-lahir"
        label="Tanggal Lahir"
        type="date"
        value={values.tanggalLahir}
        onChange={(e) => setField("tanggalLahir", e.target.value)}
        disabled={submitting}
      />
      <Input
        id="register-email"
        label="Email (opsional)"
        type="email"
        autoComplete="email"
        placeholder="anda@contoh.com"
        value={values.email}
        onChange={(e) => setField("email", e.target.value)}
        disabled={submitting}
      />
      <Input
        id="register-no-hp"
        label="No. HP (opsional)"
        type="tel"
        maxLength={16}
        autoComplete="tel"
        placeholder="08xxxxxxxxxx"
        value={values.noHp}
        onChange={(e) => setField("noHp", e.target.value)}
        disabled={submitting}
      />
      <Input
        id="register-password"
        label="Password"
        type="password"
        autoComplete="new-password"
        placeholder="Minimal 8 karakter"
        value={values.password}
        onChange={(e) => setField("password", e.target.value)}
        disabled={submitting}
      />
      <Input
        id="register-confirm-password"
        label="Konfirmasi Password"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        value={values.confirmPassword}
        onChange={(e) => setField("confirmPassword", e.target.value)}
        disabled={submitting}
      />
      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? "Memproses..." : "Buat Akun"}
      </Button>
    </form>
  );
}
