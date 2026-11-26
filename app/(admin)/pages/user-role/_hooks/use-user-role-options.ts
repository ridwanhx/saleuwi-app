"use client";

import { useEffect, useState } from "react";
import { fetchUserRoleOptionsApi } from "../_services/user-role-api";
import { UserRoleOptions } from "../_types/user-role";

const EMPTY: UserRoleOptions = { users: [], roles: [], rws: [], rts: [] };

/** Gagal memuat => opsi kosong; modal otomatis fallback ke input UUID. */
export function useUserRoleOptions() {
  const [options, setOptions] = useState<UserRoleOptions>(EMPTY);

  useEffect(() => {
    let cancelled = false;
    fetchUserRoleOptionsApi()
      .then((data) => !cancelled && setOptions(data))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return options;
}
