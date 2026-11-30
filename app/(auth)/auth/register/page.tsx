import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "../_components/register-form";

export const metadata: Metadata = {
  title: "Register",
};

export default function SplitRegisterPage() {
  return (
    <div className="grid w-full self-stretch lg:grid-cols-2">
      <div className="hidden lg:flex flex-col items-center justify-center bg-primary p-8 text-primary-foreground">
        <h2 className="text-3xl font-bold">Mulai Sekarang</h2>
        <p className="mt-2 max-w-sm text-center text-primary-foreground/80">
          Aktifkan akun Anda dengan NIK dan tanggal lahir yang tercatat pada data warga.
        </p>
      </div>
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Buat Akun</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Gunakan NIK dan tanggal lahir sesuai data warga
            </p>
          </div>
          <RegisterForm />
          <p className="text-sm text-muted-foreground">
            Sudah punya akun?{" "}
            <Link href="/auth/login" className="text-primary hover:underline">
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
