"use client";

import { useEffect, useState } from "react";

const LOGIN_PATH = "/auth/login";

export type CurrentUserRole = {
  kode: string | null;
  nama: string | null;
  levelScope: string; // "RW" | "RT" | "SELF"
};

/** Bentuk data dari GET /api/auth/me (hanya field yang dipakai UI). */
export type CurrentUser = {
  id: string;
  nama: string | null; // dari data warga yang terhubung; akun pengurus tanpa data warga -> null
  email: string | null;
  noHp: string | null;
  roles: CurrentUserRole[];
};

// Cakupan terluas lebih dulu: Ketua RW > Ketua RT > role tingkat warga
const SCOPE_ORDER: Record<string, number> = { RW: 0, RT: 1, SELF: 2 };

export function getDisplayName(user: Pick<CurrentUser, "nama" | "email" | "noHp"> | null): string {
  return user?.nama || user?.email || user?.noHp || "Pengguna";
}

/** Role utama untuk label di header: yang cakupannya terluas. */
export function getPrimaryRoleLabel(roles: CurrentUserRole[] | undefined): string {
  const primary = [...(roles ?? [])].sort(
    (a, b) => (SCOPE_ORDER[a.levelScope] ?? 99) - (SCOPE_ORDER[b.levelScope] ?? 99),
  )[0];
  return primary?.nama || primary?.kode || "Tanpa role";
}

/** User yang sedang login. Bila sesi sudah tidak berlaku, cookie dibersihkan dan pengguna dikirim ke login. */
export function useCurrentUser() {
  const [state, setState] = useState<{ user: CurrentUser | null; loading: boolean }>({
    user: null,
    loading: true,
  });

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const res = await fetch("/api/auth/me");

        if (res.status === 401) {
          // Kedaluwarsa, atau akun dinonaktifkan/dihapus padahal token masih sah: jangan biarkan terjebak
          await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
          window.location.assign(LOGIN_PATH);
          return;
        }

        const body = await res.json().catch(() => null);
        if (active) setState({ user: res.ok && body?.status ? body.data : null, loading: false });
      } catch (error) {
        console.error("Gagal memuat data pengguna:", error);
        if (active) setState({ user: null, loading: false });
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return state;
}
