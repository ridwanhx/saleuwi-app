import Link from "next/link";

interface UserRoleDetailFallbackProps {
  message?: string;
}

export function UserRoleDetailFallback({
  message = "Data detail penugasan role tidak ditemukan atau tidak dapat dimuat.",
}: UserRoleDetailFallbackProps) {
  return (
    <div className="rounded-lg border bg-white p-6 text-center">
      <p className="text-sm text-neutral-600">{message}</p>
      <div className="mt-4">
        <Link
          href="/user-role"
          className="inline-flex rounded-md border px-3.5 py-1.5 text-sm font-medium hover:bg-neutral-50"
        >
          Kembali ke Daftar Role User
        </Link>
      </div>
    </div>
  );
}