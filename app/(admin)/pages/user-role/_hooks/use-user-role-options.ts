import { useCallback, useEffect, useState } from "react";
import { fetchUserRoleOptionsApi } from "../_services/user-role-api";
import type { UserRoleOptions } from "../_types/user-role";

const EMPTY: UserRoleOptions = { users: [], roles: [], rws: [], rts: [] };

export function useUserRoleOptions() {
  const [options, setOptions] = useState<UserRoleOptions>(EMPTY);
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchUserRoleOptionsApi();
      setOptions(data);
    } catch {
      // biarkan state terakhir atau EMPTY
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { ...options, loading, reload };
}