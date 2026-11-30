import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginFormWrapper } from "../_components/login-form-wrapper";

export const metadata: Metadata = {
  title: "Login",
};

export default function SplitLoginPage() {
  return (
    <div className="grid w-full self-stretch lg:grid-cols-2">
      <div className="hidden lg:flex flex-col items-center justify-center bg-primary p-8 text-primary-foreground">
        <h2 className="text-3xl font-bold">Selamat Datang Kembali</h2>
        <p className="mt-2 max-w-sm text-center text-primary-foreground/80">
          Masuk untuk mengakses data kependudukan, iuran, dan layanan RT/RW Anda.
        </p>
      </div>
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Masuk</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Masukkan NIK, email, atau no. HP dan password Anda
            </p>
          </div>
          <Suspense fallback={null}>
            <LoginFormWrapper />
          </Suspense>
          <p className="text-sm text-muted-foreground">
            Belum punya akun?{" "}
            <Link href="/auth/register" className="text-primary hover:underline">
              Daftar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}