"use client";

import { useCallback, useState } from "react";

export function useSelection<T extends string = string>(initialIds: T[] = []) {
  const [selectedIds, setSelectedIds] = useState<T[]>(initialIds);

  const toggle = useCallback((id: T) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleAll = useCallback((ids: T[]) => {
    setSelectedIds((prev) => {
      const allSelected = ids.length > 0 && ids.every((id) => prev.includes(id));
      return allSelected ? [] : ids;
    });
  }, []);

  const clear = useCallback(() => {
    setSelectedIds([]);
  }, []);

  return {
    selectedIds,
    isSelected: (id: T) => selectedIds.includes(id),
    toggle,
    toggleAll,
    clear,
  };
}